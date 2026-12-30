// FinePrint's benchmark: the same agent the visitor chats with reviews each sample contract on the visitor's own
// model, headless, and is scored against the answer key. It runs AI Connect's `runConversation` with the session of
// the visitor's connection, so the model, the plan and the cost are the visitor's, and the site runs no server.

import { runConversation } from '@tensorpass/aiconnect';
import type { ProviderSession } from '@tensorpass/aiconnect';
import type { SampleContract } from '../data/contracts.ts';
import { parseContract } from './clauses.ts';
import { BENCHMARK_QUESTION, benchmarkSystem } from './prompts.ts';
import { scoreReview, totalsOf } from './scoring.ts';
import type { ContractScore, RunTotals } from './scoring.ts';
import { ReviewStore } from './store.ts';
import type { ReviewStats } from './store.ts';
import { reviewTools } from './tools.ts';
import type { RiskFlag } from './types.ts';

export interface ContractRun {
  sampleId: string;
  title: string;
  flags: RiskFlag[];
  stats: ReviewStats;
  score: ContractScore;
  seconds: number;
  error?: string;
}

export interface BenchmarkRun {
  id: string;
  model: string;
  provider: string;
  at: string;
  contracts: ContractRun[];
  totals: RunTotals;
  seconds: number;
}

export interface BenchmarkOptions {
  session: ProviderSession;
  samples: SampleContract[];
  // The name the connection gives the model, which a session may not know.
  model?: string;
  provider?: string;
  signal?: AbortSignal;
  onProgress?: (done: ContractRun[], current: SampleContract | null) => void;
  now?: () => number;
}

export async function reviewSample(session: ProviderSession, sample: SampleContract, signal?: AbortSignal,
  now = () => Date.now()): Promise<ContractRun> {
  const store = new ReviewStore(parseContract(sample.text, sample.title, sample.reviewFor));
  const started = now();
  let error: string | undefined;
  try {
    await runConversation({
      session,
      tools: reviewTools(store, { redlines: false }),
      messages: [
        { role: 'system', content: benchmarkSystem(sample.reviewFor) },
        { role: 'user', content: BENCHMARK_QUESTION },
      ],
      maxSteps: 8,
      maxToolCalls: 16,
      signal,
    });
  } catch (reason) {
    if (signal?.aborted) {
      throw reason;
    }
    // A run that failed part way keeps what it filed: the score shows what the model did before it stopped.
    error = reason instanceof Error ? reason.message : String(reason);
  }
  const { flags, stats } = store.get();
  return { sampleId: sample.id, title: sample.title, flags, stats, seconds: (now() - started) / 1000,
    score: scoreReview(flags, sample.gold, sample.optional, stats), ...(error && { error }) };
}

export async function runBenchmark(options: BenchmarkOptions): Promise<BenchmarkRun> {
  const now = options.now ?? (() => Date.now());
  const started = now();
  const contracts: ContractRun[] = [];
  for (const sample of options.samples) {
    options.onProgress?.([...contracts], sample);
    contracts.push(await reviewSample(options.session, sample, options.signal, now));
  }
  options.onProgress?.([...contracts], null);
  const model = options.model || options.session.model || 'Unknown model';
  return {
    id: `${started.toString(36)}-${Math.random().toString(36).slice(2, 7)}`,
    model,
    provider: options.provider || options.session.providerId,
    at: new Date(started).toISOString(),
    contracts,
    totals: totalsOf(contracts.map((run) => run.score), contracts.map((run) => run.stats)),
    seconds: (now() - started) / 1000,
  };
}
