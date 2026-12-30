// Splits a contract's text into clauses. A numbered line such as "3.1 Minimum service. The Intern..." starts a clause,
// and a line such as "3. SERVICE COMMITMENT" names the section the clauses under it belong to. A contract with no
// numbered clauses is split into paragraphs, numbered P1, P2 and so on, so every piece of it can still be cited.

import type { Clause, Contract } from './types.ts';

const NUMBERED = /^\s*(?:clause\s+|section\s+|§\s*)?(\d+(?:\.\d+)+|\d+)[.)]?\s+(.+)$/i;

// A line that is all capitals, or short with no full stop, reads as a heading rather than as a clause.
function isHeading(rest: string): boolean {
  const letters = rest.replace(/[^A-Za-z]/g, '');
  return (letters.length > 0 && letters === letters.toUpperCase() && rest.length < 80)
    || (rest.length < 50 && !/[.;:]/.test(rest));
}

function titled(id: string, rest: string, section?: string): Clause {
  const title = /^([A-Z][^.]{1,40})\.\s+(.+)$/.exec(rest);
  return title
    ? { id, section, title: title[1].trim(), text: title[2].trim() }
    : { id, section, text: rest.trim() };
}

function paragraphs(text: string): Clause[] {
  return text.split(/\n\s*\n/).map((block) => block.replace(/\s+/g, ' ').trim()).filter(Boolean)
    .map((block, index) => ({ id: `P${index + 1}`, text: block }));
}

export function parseContract(text: string, title = 'Your contract', reviewFor = 'you'): Contract {
  const lines = text.replace(/\r\n?/g, '\n').split('\n');
  const clauses: Clause[] = [];
  const preamble: string[] = [];
  let section: string | undefined;
  let current: Clause | null = null;
  for (const line of lines) {
    const match = NUMBERED.exec(line);
    if (match && match[1].includes('.')) {
      current = titled(match[1], match[2], section);
      clauses.push(current);
    } else if (match && isHeading(match[2])) {
      section = match[2].trim();
      current = null;
    } else if (match) {
      current = titled(match[1], match[2], section);
      clauses.push(current);
    } else if (line.trim() && current) {
      current.text = `${current.text} ${line.trim()}`;
    } else if (line.trim() && clauses.length === 0) {
      preamble.push(line.trim());
    }
  }
  if (clauses.length < 2) {
    return { title, reviewFor, clauses: paragraphs(text), preamble: '' };
  }
  return { title, reviewFor, clauses, preamble: preamble.join('\n') };
}

// The forms a model writes a clause's number in, "§3.1", "Clause 3.1", "3.1." or "p4", read as "3.1" and "P4".
export function normalizeClauseId(raw: unknown): string {
  const text = String(raw ?? '').trim().replace(/^(?:clause|section|§)\s*/i, '').replace(/[.)\s]+$/, '');
  return /^p\d+$/i.test(text) ? text.toUpperCase() : text;
}

export function findClause(contract: Contract, raw: unknown): Clause | undefined {
  const id = normalizeClauseId(raw);
  return contract.clauses.find((clause) => clause.id === id);
}

// The clause as the model reads it: its number, where it sits, and its words.
export function clauseLine(clause: Clause): string {
  const where = [clause.section, clause.title].filter(Boolean).join(' / ');
  return `[${clause.id}]${where ? ` (${where})` : ''} ${clause.text}`;
}
