// Scores a review against a sample contract's answer key, the way FinePrint's benchmark reports it: which planted
// problems the model caught (recall), how many of its flags were real (precision), whether it rated them as the key
// does (severity agreement) and how often its quotes were exact on the first try (grounding).

import type { GoldIssue } from '../data/contracts.ts';
import type { ReviewStats } from './store.ts';
import type { RiskFlag } from './types.ts';

export interface ContractScore {
  caught: GoldIssue[];
  missed: GoldIssue[];
  falseAlarms: RiskFlag[];
  // Flags on clauses the key leaves open, which count neither way.
  neutral: RiskFlag[];
  severityMatches: number;
  precision: number;
  recall: number;
  f1: number;
  grounding: number;
}

const ratio = (part: number, whole: number) => (whole ? part / whole : 0);

export function f1Of(precision: number, recall: number): number {
  return precision + recall ? (2 * precision * recall) / (precision + recall) : 0;
}

export function scoreReview(flags: RiskFlag[], gold: GoldIssue[], optional: string[], stats: ReviewStats): ContractScore {
  const flagged = new Map(flags.map((flag) => [flag.clauseId, flag]));
  const goldIds = new Set(gold.map((issue) => issue.clauseId));
  const caught = gold.filter((issue) => flagged.has(issue.clauseId));
  const missed = gold.filter((issue) => !flagged.has(issue.clauseId));
  const neutral = flags.filter((flag) => !goldIds.has(flag.clauseId) && optional.includes(flag.clauseId));
  const falseAlarms = flags.filter((flag) => !goldIds.has(flag.clauseId) && !optional.includes(flag.clauseId));
  const severityMatches = caught.filter((issue) => flagged.get(issue.clauseId)?.severity === issue.severity).length;
  const precision = ratio(caught.length, caught.length + falseAlarms.length);
  const recall = ratio(caught.length, gold.length);
  return { caught, missed, falseAlarms, neutral, severityMatches, precision, recall, f1: f1Of(precision, recall),
    grounding: ratio(stats.flagAttempts - stats.quoteRejections, stats.flagAttempts) };
}

export interface RunTotals {
  precision: number;
  recall: number;
  f1: number;
  severity: number;
  grounding: number;
}

// Micro-averaged over every contract: each planted problem and each flag counts once.
export function totalsOf(scores: ContractScore[], stats: ReviewStats[]): RunTotals {
  const caught = scores.reduce((sum, score) => sum + score.caught.length, 0);
  const missed = scores.reduce((sum, score) => sum + score.missed.length, 0);
  const alarms = scores.reduce((sum, score) => sum + score.falseAlarms.length, 0);
  const matches = scores.reduce((sum, score) => sum + score.severityMatches, 0);
  const attempts = stats.reduce((sum, stat) => sum + stat.flagAttempts, 0);
  const rejections = stats.reduce((sum, stat) => sum + stat.quoteRejections, 0);
  const precision = ratio(caught, caught + alarms);
  const recall = ratio(caught, caught + missed);
  return { precision, recall, f1: f1Of(precision, recall), severity: ratio(matches, caught),
    grounding: ratio(attempts - rejections, attempts) };
}
