// FinePrint's tools, run in the visitor's browser as an AI Connect `ToolSource`. The visitor's own model reads the
// contract through them, checks the playbook, notes its risks in the margin and proposes redlines. Nothing here
// calls a server: the contract never leaves the page except in the chat the visitor's own AI account answers.

import type { ToolDefinition, ToolSource } from '@tensorpass/aiconnect';
import { PLAYBOOK, playbookFor } from '../data/playbook.ts';
import { clauseLine, findClause, normalizeClauseId } from './clauses.ts';
import { quoteFound } from './quote.ts';
import { searchClauses } from './search.ts';
import type { ReviewStore } from './store.ts';
import { CATEGORIES, SEVERITIES } from './types.ts';
import type { RiskCategory, RiskFlag, Severity } from './types.ts';

// A contract up to this many clauses is read whole in one call. A longer one is read through search and read_clause.
const WHOLE_CONTRACT_CLAUSES = 60;

const READ_ONLY = { readOnlyHint: true, idempotentHint: true, openWorldHint: false };

const FLAG_SCHEMA = {
  type: 'object',
  properties: {
    clause_id: { type: 'string', description: 'The clause number exactly as read_contract shows it, such as "3.1".' },
    category: { type: 'string', enum: [...CATEGORIES] },
    severity: { type: 'string', enum: [...SEVERITIES],
      description: 'high: could cost real money, rights or freedom to work; medium: unfair, worth negotiating; low: worth knowing.' },
    title: { type: 'string', description: 'A plain headline of 3 to 8 words, such as "Two-year bond with a flat penalty".' },
    quote: { type: 'string', description: 'The exact words of the clause the risk rests on, copied character for character. Use ... to skip words.' },
    why: { type: 'string', description: 'One or two sentences on why it hurts the party you review for.' },
    ask: { type: 'string', description: 'What to ask the other side for instead, in one sentence.' },
  },
  required: ['clause_id', 'category', 'severity', 'title', 'quote', 'why', 'ask'],
};

export const TOOL_DEFINITIONS: ToolDefinition[] = [
  {
    name: 'read_contract',
    title: 'Reading the contract',
    description: 'Returns the whole contract, one clause per line with its number in brackets. Call it first.',
    annotations: READ_ONLY,
    inputSchema: { type: 'object', properties: {} },
  },
  {
    name: 'search_contract',
    title: 'Searching the contract',
    description: 'Finds the clauses that best match some words, such as "notice period" or "training costs".',
    annotations: READ_ONLY,
    inputSchema: {
      type: 'object',
      properties: { query: { type: 'string' }, limit: { type: 'integer', minimum: 1, maximum: 10 } },
      required: ['query'],
    },
  },
  {
    name: 'read_clause',
    title: 'Reading a clause',
    description: 'Returns one clause in full by its number.',
    annotations: READ_ONLY,
    inputSchema: { type: 'object', properties: { clause_id: { type: 'string' } }, required: ['clause_id'] },
  },
  {
    name: 'consult_playbook',
    title: 'Checking the review playbook',
    description: 'Returns the review playbook for kinds of clause: what to look for, what a fair version says, what to '
      + `ask for, and notes for Indian law. Topics: ${CATEGORIES.filter((topic) => topic !== 'other').join(', ')}.`,
    annotations: READ_ONLY,
    inputSchema: {
      type: 'object',
      properties: { topics: { type: 'array', items: { type: 'string' }, minItems: 1, maxItems: 8 } },
      required: ['topics'],
    },
  },
  {
    name: 'flag_risks',
    title: 'Marking risks in the margin',
    description: 'Notes one or more risks in the margin of the visitor\'s contract, one per clause. Each quote is checked against '
      + 'its clause: a flag whose quote is not word for word in the clause is refused, and you should read the clause '
      + 'and file it again. Filing a clause again replaces its earlier flag. File every risk in one call.',
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    inputSchema: {
      type: 'object',
      properties: { flags: { type: 'array', items: FLAG_SCHEMA, minItems: 1, maxItems: 20 } },
      required: ['flags'],
    },
  },
  {
    name: 'propose_redline',
    title: 'Proposing a redline',
    description: 'Proposes new wording for one clause. The visitor approves it before it appears, marked up, in the '
      + 'contract. Use it only when the visitor asks for new wording.',
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    inputSchema: {
      type: 'object',
      properties: {
        clause_id: { type: 'string' },
        replacement: { type: 'string', description: 'The full new wording of the clause.' },
        rationale: { type: 'string', description: 'One sentence on what changes and why it is fairer.' },
      },
      required: ['clause_id', 'replacement', 'rationale'],
    },
  },
];

function text(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

function pick<T extends string>(value: unknown, allowed: readonly T[], fallback: T): T {
  const wanted = text(value).toLowerCase() as T;
  return allowed.includes(wanted) ? wanted : fallback;
}

export interface ReviewToolsOptions {
  // Leave out propose_redline, as the benchmark does: it reviews, it does not redraft.
  redlines?: boolean;
}

export function reviewTools(store: ReviewStore, { redlines = true }: ReviewToolsOptions = {}): ToolSource {
  const calls: Record<string, (args: Record<string, unknown>) => string> = {
    read_contract: () => {
      const { contract } = store.get();
      const header = `${contract.title}. Review it for ${contract.reviewFor}.`;
      if (contract.clauses.length > WHOLE_CONTRACT_CLAUSES) {
        const outline = contract.clauses.map((clause) => `[${clause.id}] ${clause.title ?? clause.text.slice(0, 60)}`);
        return `${header} It has ${contract.clauses.length} clauses, too many to read at once. Outline:\n${outline.join('\n')}\n`
          + 'Read the clauses you need with read_clause or search_contract.';
      }
      return [header, contract.preamble, ...contract.clauses.map(clauseLine)].filter(Boolean).join('\n');
    },
    search_contract: (args) => {
      const limit = Math.min(Math.max(Number(args.limit) || 5, 1), 10);
      const hits = searchClauses(store.get().contract.clauses, text(args.query), limit);
      return hits.length ? hits.map((hit) => clauseLine(hit.clause)).join('\n') : 'No clause matches those words.';
    },
    read_clause: (args) => {
      const clause = findClause(store.get().contract, args.clause_id);
      if (!clause) {
        throw new Error(`There is no clause ${text(args.clause_id)}. Clause numbers are in read_contract.`);
      }
      return clauseLine(clause);
    },
    consult_playbook: (args) => {
      const topics = Array.isArray(args.topics) ? args.topics.map(String) : [text(args.topics)];
      const entries = [...new Set(topics.map(playbookFor).filter((entry) => entry !== undefined))];
      if (!entries.length) {
        return `No playbook entry for those topics. Topics: ${PLAYBOOK.map((entry) => entry.category).join(', ')}.`;
      }
      return JSON.stringify(entries.map((entry) => ({ topic: entry.category, look_for: entry.lookFor,
        fair_version: entry.fairVersion, ask_for: entry.ask, ...(entry.india && { india: entry.india }) })));
    },
    flag_risks: (args) => {
      const flags = Array.isArray(args.flags) ? args.flags : [];
      if (!flags.length) {
        throw new Error('Give the risks as a list under "flags".');
      }
      const results = flags.map((raw: Record<string, unknown>) => {
        const clause = findClause(store.get().contract, raw.clause_id);
        const id = normalizeClauseId(raw.clause_id);
        if (!clause) {
          store.countAttempt(true);
          return `${id}: refused, there is no such clause.`;
        }
        const quote = text(raw.quote);
        if (!quoteFound(quote, clause.text)) {
          store.countAttempt(true);
          return `${id}: refused, the quote is not word for word in clause ${id}. Read it with read_clause and file it again.`;
        }
        store.countAttempt(false);
        const flag: RiskFlag = {
          clauseId: clause.id,
          category: pick<RiskCategory>(raw.category, CATEGORIES, 'other'),
          severity: pick<Severity>(raw.severity, SEVERITIES, 'medium'),
          title: text(raw.title) || 'Risk',
          quote,
          why: text(raw.why),
          ask: text(raw.ask),
        };
        store.addFlag(flag);
        return `${id}: filed (${flag.severity}, quote verified).`;
      });
      return results.join('\n');
    },
    propose_redline: (args) => {
      const clause = findClause(store.get().contract, args.clause_id);
      if (!clause) {
        throw new Error(`There is no clause ${text(args.clause_id)}.`);
      }
      const replacement = text(args.replacement);
      if (!replacement) {
        throw new Error('Give the new wording as "replacement".');
      }
      store.addRedline({ clauseId: clause.id, replacement, rationale: text(args.rationale) });
      return `Redline for ${clause.id} is now shown in the contract, marked up.`;
    },
  };

  const offered = TOOL_DEFINITIONS.filter((tool) => redlines || tool.name !== 'propose_redline');
  return {
    listTools: async () => offered,
    callTool: async (name, args) => {
      const run = calls[name];
      if (!run || !offered.some((tool) => tool.name === name)) {
        throw new Error(`Unknown tool ${name}`);
      }
      store.countCall();
      return run(args ?? {});
    },
  };
}
