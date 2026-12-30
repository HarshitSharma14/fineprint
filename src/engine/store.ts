// The review's state outside React: the contract under review, the risks the model flagged and the redlines it
// proposed. The tools write here as the visitor's model calls them, and the page reads it with
// `useSyncExternalStore`, so a flag shows in the contract's margin the moment the tool runs, before the answer ends.

import type { Contract, Redline, RiskFlag } from './types.ts';

export interface ReviewStats {
  // Every flag the model tried to file, and the ones refused because their quote is not in the clause.
  flagAttempts: number;
  quoteRejections: number;
  toolCalls: number;
}

export interface ReviewState {
  contract: Contract;
  flags: RiskFlag[];
  redlines: Redline[];
  stats: ReviewStats;
  // True while the marks are the hand-written example rather than a model's review.
  example: boolean;
}

const EMPTY_STATS: ReviewStats = { flagAttempts: 0, quoteRejections: 0, toolCalls: 0 };

export class ReviewStore {
  private state: ReviewState;
  private readonly listeners = new Set<() => void>();

  constructor(contract: Contract) {
    this.state = { contract, flags: [], redlines: [], stats: { ...EMPTY_STATS }, example: false };
  }

  get = (): ReviewState => this.state;

  subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  };

  private set(next: Partial<ReviewState>) {
    this.state = { ...this.state, ...next };
    for (const listener of this.listeners) {
      listener();
    }
  }

  load(contract: Contract) {
    this.set({ contract, flags: [], redlines: [], stats: { ...EMPTY_STATS }, example: false });
  }

  clearReview() {
    this.set({ flags: [], redlines: [], stats: { ...EMPTY_STATS }, example: false });
  }

  showExample(flags: RiskFlag[]) {
    this.set({ flags, redlines: [], stats: { ...EMPTY_STATS }, example: true });
  }

  countCall() {
    this.set({ stats: { ...this.state.stats, toolCalls: this.state.stats.toolCalls + 1 } });
  }

  countAttempt(rejected: boolean) {
    const { stats } = this.state;
    this.set({ stats: { ...stats, flagAttempts: stats.flagAttempts + 1,
      quoteRejections: stats.quoteRejections + (rejected ? 1 : 0) } });
  }

  // A clause holds one flag: a second flag on it replaces the first, as a reviewer who changes their mind.
  addFlag(flag: RiskFlag) {
    const kept = this.state.example ? [] : this.state.flags;
    this.set({ flags: [...kept.filter((one) => one.clauseId !== flag.clauseId), flag], example: false });
  }

  removeFlag(clauseId: string) {
    this.set({ flags: this.state.flags.filter((flag) => flag.clauseId !== clauseId) });
  }

  addRedline(redline: Redline) {
    this.set({ redlines: [...this.state.redlines.filter((kept) => kept.clauseId !== redline.clauseId), redline] });
  }

  removeRedline(clauseId: string) {
    this.set({ redlines: this.state.redlines.filter((redline) => redline.clauseId !== clauseId) });
  }
}
