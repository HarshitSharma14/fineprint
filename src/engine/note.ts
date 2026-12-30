// A message the visitor can paste to the other side, built from the flags. It is drafted in the page; FinePrint
// sends nothing anywhere.
import type { RiskFlag } from './types.ts';

const ORDER = { high: 0, medium: 1, low: 2 };

export function bySeverity(flags: RiskFlag[]): RiskFlag[] {
  return [...flags].sort((a, b) => ORDER[a.severity] - ORDER[b.severity]
    || a.clauseId.localeCompare(b.clauseId, undefined, { numeric: true }));
}

export function negotiationNote(flags: RiskFlag[], title: string): string {
  const asks = bySeverity(flags).map((flag, index) => `${index + 1}. Clause ${flag.clauseId} (${flag.title}): ${flag.ask}`);
  return `Hi,\n\nThank you for sending the ${title.toLowerCase()}. Before I sign, I'd like to discuss these points:\n\n`
    + `${asks.join('\n')}\n\nHappy to talk them through.\n\nBest regards`;
}
