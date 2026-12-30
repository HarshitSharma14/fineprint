import { useRef, useState } from 'react';
import type { ChangeEvent } from 'react';
import { SAMPLES } from '../data/contracts.ts';
import { EXAMPLE_FLAGS, EXAMPLE_SAMPLE } from '../data/example.ts';
import { parseContract } from '../engine/clauses.ts';
import { negotiationNote } from '../engine/note.ts';
import { SEVERITIES } from '../engine/types.ts';
import { store, useReview } from '../reviewContext.ts';

const TALLY = { high: 'high', medium: 'to negotiate', low: 'to know' };

export function Toolbar({ onReview }: { onReview: () => void }) {
  const { contract, flags, stats, example } = useReview();
  const [pasting, setPasting] = useState(false);
  const [draft, setDraft] = useState('');
  const [side, setSide] = useState('');
  const [copied, setCopied] = useState(false);
  const file = useRef<HTMLInputElement>(null);
  const sample = SAMPLES.find((one) => one.title === contract.title);

  const open = (text: string, title: string, reviewFor: string) => {
    store.load(parseContract(text, title, reviewFor));
    setPasting(false);
  };
  const upload = async (event: ChangeEvent<HTMLInputElement>) => {
    const chosen = event.target.files?.[0];
    if (chosen) {
      open(await chosen.text(), chosen.name.replace(/\.[^.]+$/, ''), side.trim() || 'you');
    }
    event.target.value = '';
  };
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(negotiationNote(flags, contract.title));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="toolbar">
      <div className="toolbar-row">
        <div className="source">
          <label htmlFor="sample" className="sr-only">Contract</label>
          <select id="sample" value={sample?.id ?? 'own'} onChange={(event) => {
            const picked = SAMPLES.find((one) => one.id === event.target.value);
            if (picked) {
              open(picked.text, picked.title, picked.reviewFor);
            }
          }}>
            {SAMPLES.map((one) => <option key={one.id} value={one.id}>{one.title}</option>)}
            <option value="own" disabled>Your own contract</option>
          </select>
          <button type="button" className="desk-button" aria-expanded={pasting} onClick={() => setPasting(!pasting)}>Paste your own</button>
          <button type="button" className="desk-button" onClick={() => file.current?.click()}>Upload a .txt</button>
          <input ref={file} type="file" accept=".txt,.md,text/plain,text/markdown" hidden onChange={upload} />
        </div>
        <div className="tally" aria-live="polite">
          {example ? (
            <>
              <span className="tally-hint">An example review, written by hand. Press Review it for your own AI's.</span>
              <button type="button" className="desk-button" onClick={() => store.clearReview()}>Clear marks</button>
            </>
          ) : flags.length ? (
            <>
              {SEVERITIES.map((severity) => {
                const count = flags.filter((flag) => flag.severity === severity).length;
                return count ? <span key={severity} className={`tally-item tally-${severity}`}>{count} {TALLY[severity]}</span> : null;
              })}
              <span className="tally-item tally-quotes" title="Flags whose quote matched the contract word for word">
                {stats.flagAttempts - stats.quoteRejections} of {stats.flagAttempts} quotes exact
              </span>
              <button type="button" className="desk-button" onClick={copy}>{copied ? 'Copied' : 'Copy a negotiation note'}</button>
              <button type="button" className="desk-button" onClick={() => store.clearReview()}>Clear marks</button>
            </>
          ) : (
            <>
              <span className="tally-hint">{sample ? sample.blurb : `${contract.clauses.length} clauses`}</span>
              {sample?.id === EXAMPLE_SAMPLE ? (
                <button type="button" className="desk-button" onClick={() => store.showExample(EXAMPLE_FLAGS)}>See an example review</button>
              ) : null}
            </>
          )}
          <button type="button" className="pen-button" onClick={onReview}>Review it</button>
        </div>
      </div>
      {pasting ? (
        <form className="paste" onSubmit={(event) => { event.preventDefault(); open(draft, 'Your contract', side.trim() || 'you'); }}>
          <textarea aria-label="Contract text" value={draft} rows={8} placeholder="Paste the contract's text. Numbered clauses such as 3.1 are kept; plain paragraphs are numbered P1, P2 and on."
            onChange={(event) => setDraft(event.target.value)} />
          <div className="paste-row">
            <label>Review it for <input value={side} onChange={(event) => setSide(event.target.value)} placeholder="the Tenant" /></label>
            <button type="submit" className="pen-button" disabled={!draft.trim()}>Open it</button>
          </div>
        </form>
      ) : null}
    </div>
  );
}
