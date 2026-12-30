# FinePrint

**An AI agent that reads the fine print of your contract, on your own AI account.** It flags the clauses that cost you, proves every quote against the contract, and drafts fairer wording you approve. A built-in benchmark then scores your own model against an answer key, so you can see whether ChatGPT, Claude or Gemini reads contracts better.

**[Try it live](https://harshitsharma14.github.io/fineprint/)** · [See an example review](https://harshitsharma14.github.io/fineprint/#example)

![FinePrint marking up an internship offer: risky words highlighted in each clause, with notes in the margin](docs/review.png)

FinePrint is built on [AI Connect](https://github.com/tensorpass/aiconnect). The AI is the visitor's own ChatGPT, Claude, Gemini or OpenRouter account, reached through AI Wallet or a sign in on the page. FinePrint has **no server, no API key and no inference bill**, and the contract never leaves the page except in the chat the visitor's own account answers.

## What it does

| Page | What happens |
| --- | --- |
| **Review** | Pick a sample contract, paste your own or upload a `.txt`. Press **Review it**: the agent reads the contract, checks each kind of clause against its playbook and marks every risk in the margin of the contract as the tools run, with the quoted words highlighted in the clause. Each note has its severity, why it hurts and what to ask for. **See an example review** shows a finished markup before you connect an AI. **Redraft this clause** asks for a redline, which waits on an approval card and shows in the contract, marked up, only after you press Approve. **Copy a negotiation note** turns the notes into a message for the other side. |
| **Benchmark your AI** | The same agent reviews 3 contracts with 24 planted risks on the visitor's model, headless, and is scored on recall, precision, severity agreement and how often its quotes were exact on the first try. Each run is kept in the browser, so a visitor who connects a second account sees their models side by side. |
| **How it works** | The tools, the guardrails and the benchmark, in plain words. |

## Why it is more than a chat box

- **An agent with tools, not one prompt.** The model works through six tools that run in the browser as an AI Connect `ToolSource`: `read_contract`, `search_contract` (a BM25 index for long contracts), `read_clause`, `consult_playbook`, `flag_risks` and `propose_redline`.
- **Grounded or refused.** `flag_risks` checks every quote against its clause, ignoring only case, spacing, quote marks and `...` skips. A paraphrase is refused with a tool error, and the agent reads the clause again and files it once more. The toolbar shows how many quotes were exact.
- **Human approval where it matters.** Reading and filing run at once. New wording for a clause goes behind AI Connect's approval cards (`{ mode: 'trust', rules: [{ tool: 'propose_redline', effect: 'ask' }] }`), with a custom card that shows the old clause struck out beside the new one.
- **Evals on the visitor's model.** The benchmark runs AI Connect's `runConversation` with the session of the visitor's own connection (`answeringState(client.state).session`), so the model, the plan and the cost are the visitor's. The answer key has *optional* clauses, where a flag counts neither as a hit nor as a false alarm, the way a careful human key does.
- **Batch-shaped tools.** AI Connect's chat loop runs at most 6 steps and 8 tool calls per question, so `flag_risks` and `consult_playbook` take lists: a whole review fits in about 4 calls.
- **A playbook with Indian law notes.** Section 27 of the Indian Contract Act on non-competes, Section 74 on penalty bonds, the MSMED Act's 45-day payment cap and the DPDP Act, 2023. It is general information to help spot problems, not legal advice.

## Run it

Node.js 22.6 or later.

```bash
npm install
npm run dev        # http://localhost:4620
```

To answer on the page, a visitor needs one of:

1. [AI Wallet](https://chromewebstore.google.com/detail/ai-wallet/gkmgamdkmlidbjfmheeghkcjdofdafge) with a ChatGPT, Claude, Gemini, Grok or OpenRouter account connected,
2. an OpenRouter sign in on the page, or
3. with a site key set, TensorPass's free answers or a TensorPass sign in.

### The site key

A TensorPass site key turns on free answers, Sign in with TensorPass and the listing in Explore. It is public and belongs in the page. Create one after signing in to TensorPass:

```bash
npx @tensorpass/aiconnect site-key your-domain.example
cp .env.example .env.local   # then set VITE_TENSORPASS_SITE_KEY=tpk_...
```

With the key set, `npm run build` also writes `dist/.well-known/tensorpass-site.txt` with the line `tensorpass-key=<key>`, which TensorPass looks for to list the site.

## Deploy

`npm run build` writes a static site to `dist/`. Any static host works, such as Vercel, Netlify or Cloudflare Pages. Set `VITE_TENSORPASS_SITE_KEY` in the host's environment for production builds. `callback.html` is the page a web account's sign in comes back to.

The repository includes a GitHub Pages workflow (`.github/workflows/pages.yml`). It tests and builds every push to `main` with `VITE_BASE=/<repository>/` and publishes `dist/`. Set the repository variable `TENSORPASS_SITE_KEY` to turn on free answers there.

## Tests

```bash
npm test        # the review engine, and the benchmark through AI Connect's real tool loop with a played model
npm run smoke   # the built app in jsdom with TensorPass's gateway played: review, redline approval and benchmark
npm run check   # typecheck, build, tests and smoke test
```

The smoke test plays the model the way AI Connect's own end-to-end tests play the gateway. A signed-in visitor presses **Review it**, the model reads the contract, files two risks with one wrong quote, gets the refusal, files it again with the exact words and answers. The test then approves a redline and runs the benchmark.

## Project layout

```
src/
  data/contracts.ts    the three sample contracts and their answer keys
  data/playbook.ts     the review playbook the agent consults
  engine/clauses.ts    splits a contract into numbered clauses
  engine/search.ts     BM25 over the clauses
  engine/quote.ts      checks a quote against its clause
  engine/tools.ts      the ToolSource the visitor's model calls
  engine/store.ts      the review's state, which the tools write and the page reads
  engine/scoring.ts    precision, recall, F1, severity agreement and grounding
  engine/benchmark.ts  the headless agent runs on the visitor's session
  components/          the review page, the risk board, the benchmark and the header
smoke/                 the jsdom smoke test
```

## Licence

Apache 2.0, like AI Connect. Every party in the sample contracts is fictional.
