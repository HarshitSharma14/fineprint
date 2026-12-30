// The shapes FinePrint's review works with: a contract split into clauses, the risks the visitor's model flags and
// the redlines it proposes.

export const CATEGORIES = [
  'payment', 'termination', 'ip', 'non_compete', 'liability', 'data_privacy', 'renewal_pricing',
  'unilateral_change', 'confidentiality', 'scope', 'penalty_bond', 'working_conditions', 'dispute', 'other',
] as const;
export type RiskCategory = (typeof CATEGORIES)[number];

export const SEVERITIES = ['high', 'medium', 'low'] as const;
export type Severity = (typeof SEVERITIES)[number];

export interface Clause {
  // The clause's own number, such as "3.1", or "P4" for the fourth paragraph of a contract with no numbers.
  id: string;
  // The section heading the clause sits under, such as "SERVICE COMMITMENT".
  section?: string;
  // The clause's own short title, such as "Minimum service".
  title?: string;
  text: string;
}

export interface Contract {
  title: string;
  reviewFor: string;
  clauses: Clause[];
  // The text before the first clause: the title block and the parties.
  preamble: string;
}

export interface RiskFlag {
  clauseId: string;
  category: RiskCategory;
  severity: Severity;
  title: string;
  // The exact words of the clause the risk rests on. FinePrint checks them against the clause before it keeps the flag.
  quote: string;
  why: string;
  ask: string;
}

export interface Redline {
  clauseId: string;
  replacement: string;
  rationale: string;
}
