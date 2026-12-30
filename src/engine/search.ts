// A small BM25 index over a contract's clauses, so the model can look for "notice period" or "non-compete" in a
// long contract without reading all of it. It runs in the visitor's browser; nothing leaves the page.

import type { Clause } from './types.ts';

const STOP = new Set(('a an and any are as at be by for from has have in is it its of on or shall that the their this to '
  + 'under was will with within without').split(' '));

export function terms(text: string): string[] {
  return text.toLowerCase().normalize('NFKD').replace(/[^a-z0-9\s]/g, ' ').split(/\s+/)
    .filter((word) => word.length > 1 && !STOP.has(word))
    .map((word) => word.replace(/(ings|ing|ions|ion|ies|es|s)$/, '') || word);
}

export interface SearchHit {
  clause: Clause;
  score: number;
}

export function searchClauses(clauses: Clause[], query: string, limit = 5): SearchHit[] {
  const docs = clauses.map((clause) => terms(`${clause.section ?? ''} ${clause.title ?? ''} ${clause.text}`));
  const average = docs.reduce((sum, doc) => sum + doc.length, 0) / Math.max(docs.length, 1);
  const wanted = [...new Set(terms(query))];
  const k1 = 1.4;
  const b = 0.75;
  const hits = docs.map((doc, index) => {
    let score = 0;
    for (const term of wanted) {
      const frequency = doc.filter((word) => word === term).length;
      if (!frequency) {
        continue;
      }
      const holding = docs.filter((other) => other.includes(term)).length;
      const idf = Math.log(1 + (docs.length - holding + 0.5) / (holding + 0.5));
      score += idf * (frequency * (k1 + 1)) / (frequency + k1 * (1 - b + b * (doc.length / average)));
    }
    return { clause: clauses[index], score };
  });
  return hits.filter((hit) => hit.score > 0).sort((a, b2) => b2.score - a.score).slice(0, limit);
}
