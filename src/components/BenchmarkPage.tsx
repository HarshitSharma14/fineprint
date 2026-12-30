import { useEffect, useRef, useState } from 'react';
import { answeringState } from '@tensorpass/aiconnect';
import { ConnectButton, useAiConnect } from '@tensorpass/aiconnect-react';
import { SAMPLES } from '../data/contracts.ts';
import { runBenchmark } from '../engine/benchmark.ts';
import type { BenchmarkRun, ContractRun } from '../engine/benchmark.ts';

const KEPT = 'fineprint:benchmark-runs';

// The account and its model, as "ChatGPT gpt-5", or the account alone when the model is unknown or the same name.
const nameOf = (run: BenchmarkRun) => (!run.model || run.model === run.provider ? run.provider : `${run.provider} ${run.model}`);
const percent = (value: number) => `${Math.round(value * 100)}%`;

function keptRuns(): BenchmarkRun[] {
  try {
    const runs = JSON.parse(localStorage.getItem(KEPT) ?? '[]') as BenchmarkRun[];
    return Array.isArray(runs) ? runs : [];
  } catch {
    return [];
  }
}

export function resultLine(run: BenchmarkRun): string {
  const caught = run.contracts.reduce((sum, contract) => sum + contract.score.caught.length, 0);
  const planted = SAMPLES.reduce((sum, sample) => sum + sample.gold.length, 0);
  return `FinePrint benchmark on ${nameOf(run)}: F1 ${percent(run.totals.f1)}, caught ${caught} of ${planted} planted `
    + `risks, precision ${percent(run.totals.precision)}, quotes exact on first try ${percent(run.totals.grounding)}, `
    + `${Math.round(run.seconds)} s.`;
}

// One row of the score sheet: a box for each planted risk, ticked when the model caught it, and a red mark for each
// flag the answer key does not hold.
function ContractRow({ run }: { run: ContractRun }) {
  const sample = SAMPLES.find((one) => one.id === run.sampleId);
  const caught = new Set(run.score.caught.map((issue) => issue.clauseId));
  return (
    <details className="sheet-row">
      <summary>
        <span className="row-title">{run.title}</span>
        <span className="boxes" aria-label={`${run.score.caught.length} of ${sample?.gold.length ?? 0} caught`}>
          {sample?.gold.map((issue) => (
            <span key={issue.clauseId} className={caught.has(issue.clauseId) ? 'box box-hit' : 'box'} title={`${issue.clauseId} ${issue.note}`} />
          ))}
          {run.score.falseAlarms.map((flag) => <span key={flag.clauseId} className="box box-alarm" title={`${flag.clauseId} ${flag.title}`} />)}
        </span>
        <span className="row-figure">{percent(run.score.f1)}</span>
      </summary>
      {run.error ? <p className="error">The run stopped early: {run.error}</p> : null}
      <ul className="breakdown">
        {run.score.caught.map((issue) => <li key={issue.clauseId} className="hit"><b>{issue.clauseId}</b> {issue.note}</li>)}
        {run.score.missed.map((issue) => <li key={issue.clauseId} className="miss"><b>{issue.clauseId}</b> {issue.note}, missed</li>)}
        {run.score.falseAlarms.map((flag) => <li key={flag.clauseId} className="alarm"><b>{flag.clauseId}</b> {flag.title}, not in the answer key</li>)}
      </ul>
      <p className="row-meta">{run.stats.toolCalls} tool calls in {Math.round(run.seconds)} s</p>
    </details>
  );
}

export function BenchmarkPage() {
  const { state } = useAiConnect();
  const answering = answeringState(state);
  const [runs, setRuns] = useState<BenchmarkRun[]>(keptRuns);
  const [progress, setProgress] = useState<{ done: number; current: string } | null>(null);
  const [failure, setFailure] = useState<string | null>(null);
  const [copied, setCopied] = useState<string | null>(null);
  const stop = useRef<AbortController | null>(null);
  useEffect(() => () => stop.current?.abort(), []);

  const start = async () => {
    if (!answering) {
      return;
    }
    const controller = new AbortController();
    stop.current = controller;
    setFailure(null);
    try {
      const run = await runBenchmark({
        session: answering.session, samples: SAMPLES, signal: controller.signal,
        model: answering.model ?? answering.session.model, provider: answering.providerName,
        onProgress: (done, current) => setProgress(current ? { done: done.length, current: current.title } : null),
      });
      const next = [run, ...runs].slice(0, 20);
      setRuns(next);
      localStorage.setItem(KEPT, JSON.stringify(next));
    } catch (reason) {
      if (!controller.signal.aborted) {
        setFailure(reason instanceof Error ? reason.message : String(reason));
      }
    } finally {
      setProgress(null);
      stop.current = null;
    }
  };
  const copy = async (run: BenchmarkRun) => {
    await navigator.clipboard.writeText(resultLine(run));
    setCopied(run.id);
    setTimeout(() => setCopied(null), 2000);
  };
  const planted = SAMPLES.reduce((sum, sample) => sum + sample.gold.length, 0);
  const [latest] = runs;

  const caughtOf = (run: BenchmarkRun) => run.contracts.reduce((sum, contract) => sum + contract.score.caught.length, 0);
  const best = Math.max(0.0001, ...runs.map((run) => run.totals.f1));

  return (
    <div className="bench">
      <article className="scoresheet">
        <header className="scoresheet-head">
          <h1>{latest ? `${nameOf(latest)} caught ${caughtOf(latest)} of ${planted} planted risks` : 'How well does your AI read a contract?'}</h1>
          <p>The agent you chat with reviews {SAMPLES.length} contracts with {planted} planted risks on your own model,
            and is marked against the answer key. Connect another account and run it again to compare models.</p>
        </header>

        {latest ? (
          <dl className="figures">
            {([['F1', latest.totals.f1], ['Caught', latest.totals.recall], ['Real flags', latest.totals.precision],
              ['Severity as the key', latest.totals.severity], ['Exact quotes', latest.totals.grounding]] as const)
              .map(([label, value]) => (
                <div key={label}><dt>{label}</dt><dd>{percent(value)}</dd></div>
              ))}
          </dl>
        ) : null}

        <div className="sheet-rows">
          {latest ? latest.contracts.map((contract) => <ContractRow key={contract.sampleId} run={contract} />) : SAMPLES.map((sample) => (
            <div key={sample.id} className="sheet-row sheet-row-empty">
              <span className="row-title">{sample.title}</span>
              <span className="boxes">{sample.gold.map((issue) => <span key={issue.clauseId} className="box" />)}</span>
              <span className="row-figure">{sample.gold.length} planted</span>
            </div>
          ))}
        </div>

        <div className="bench-actions">
          {progress ? (
            <>
              <span className="spinner" aria-hidden="true" />
              <span role="status">Reviewing the {progress.current.toLowerCase()}, {progress.done + 1} of {SAMPLES.length}</span>
              <button type="button" className="desk-button on-paper" onClick={() => stop.current?.abort()}>Stop</button>
            </>
          ) : answering ? (
            <button type="button" className="pen-button" onClick={start}>
              {latest ? 'Run it again' : 'Run the benchmark'} on {answering.providerName}
            </button>
          ) : (
            <>
              <span>Connect your AI to run it.</span>
              <ConnectButton className="connect" />
            </>
          )}
          <span className="bench-cost">Each contract is one agent run of about 4 to 8 requests on your account.</span>
        </div>
        {failure ? <p className="error" role="alert">{failure}</p> : null}
      </article>

      {runs.length ? (
        <section className="standings" aria-label="Your models">
          <h2>Your models</h2>
          <ol>
            {[...runs].sort((a, b) => b.totals.f1 - a.totals.f1).map((run) => (
              <li key={run.id}>
                <span className="standing-name">{nameOf(run)}<small>{new Date(run.at).toLocaleString()}</small></span>
                <span className="standing-bar"><span style={{ width: `${(run.totals.f1 / best) * 100}%` }} /></span>
                <span className="standing-figure">{percent(run.totals.f1)}</span>
                <span className="standing-detail">{caughtOf(run)}/{planted} caught, {percent(run.totals.grounding)} exact quotes, {Math.round(run.seconds)} s</span>
                <button type="button" className="text-button on-desk" onClick={() => copy(run)}>{copied === run.id ? 'Copied' : 'Copy result'}</button>
              </li>
            ))}
          </ol>
        </section>
      ) : null}
    </div>
  );
}
