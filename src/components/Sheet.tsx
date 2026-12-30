// The contract as a marked-up sheet: each clause on the left, and in the margin, the note the agent filed on it. The
// words a flag quotes are highlighted in the clause itself, in the colour of its severity, so the reader sees exactly
// what the risk rests on.

import type { ReactNode } from 'react';
import { locateQuote } from '../engine/quote.ts';
import type { Clause, Redline, RiskFlag } from '../engine/types.ts';
import { store, useReview } from '../reviewContext.ts';

const SEVERITY_WORD = { high: 'High risk', medium: 'Worth negotiating', low: 'Worth knowing' };

function marked(clause: Clause, flag?: RiskFlag): ReactNode {
  const ranges = flag ? locateQuote(flag.quote, clause.text) : null;
  if (!flag || !ranges) {
    return clause.text;
  }
  const parts: ReactNode[] = [];
  let from = 0;
  ranges.forEach(([start, end], index) => {
    parts.push(clause.text.slice(from, start));
    parts.push(<mark key={index} className={`hl hl-${flag.severity}`}>{clause.text.slice(start, end)}</mark>);
    from = end;
  });
  parts.push(clause.text.slice(from));
  return parts;
}

function Note({ flag, onRedline }: { flag: RiskFlag; onRedline: (clauseId: string) => void }) {
  return (
    <aside className={`note note-${flag.severity}`} aria-label={`${SEVERITY_WORD[flag.severity]}: ${flag.title}`}>
      <p className="note-kind">{SEVERITY_WORD[flag.severity]}</p>
      <h3>{flag.title}</h3>
      <p>{flag.why}</p>
      <p className="note-ask"><span>Ask for</span> {flag.ask}</p>
      <div className="note-actions">
        <button type="button" className="text-button" onClick={() => onRedline(flag.clauseId)}>Redraft this clause</button>
        <button type="button" className="text-button quiet" onClick={() => store.removeFlag(flag.clauseId)}>Dismiss</button>
      </div>
    </aside>
  );
}

function RedlineText({ clause, redline }: { clause: Clause; redline: Redline }) {
  return (
    <>
      <del>{clause.text}</del>{' '}
      <ins>{redline.replacement}</ins>
      <span className="redline-meta">
        {redline.rationale}{' '}
        <button type="button" className="text-button" onClick={() => store.removeRedline(clause.id)}>Undo redraft</button>
      </span>
    </>
  );
}

export function Sheet({ onRedline }: { onRedline: (clauseId: string) => void }) {
  const { contract, flags, redlines } = useReview();
  return (
    <article className="sheet" aria-label={contract.title}>
      <header className="sheet-head">
        <h1>{contract.title}</h1>
        {contract.preamble ? <p className="sheet-parties">{contract.preamble.split('\n').slice(1).join(' ') || contract.preamble}</p> : null}
        <p className="sheet-side">Read on behalf of {contract.reviewFor}</p>
      </header>
      <ol className="clauses">
        {contract.clauses.map((clause, index) => {
          const flag = flags.find((one) => one.clauseId === clause.id);
          const redline = redlines.find((one) => one.clauseId === clause.id);
          const heading = clause.section && clause.section !== contract.clauses[index - 1]?.section;
          return (
            <li key={clause.id} id={`clause-${clause.id}`} className={flag ? `clause is-flagged` : 'clause'}>
              {heading ? <h2 className="clause-section">{clause.section!.charAt(0) + clause.section!.slice(1).toLowerCase()}</h2> : null}
              <div className="clause-row">
                <p className="clause-text">
                  <span className="clause-id">{clause.id}</span>
                  {clause.title ? <strong>{clause.title}. </strong> : null}
                  {redline ? <RedlineText clause={clause} redline={redline} /> : marked(clause, flag)}
                </p>
                <div className="margin">{flag ? <Note flag={flag} onRedline={onRedline} /> : null}</div>
              </div>
            </li>
          );
        })}
      </ol>
    </article>
  );
}
