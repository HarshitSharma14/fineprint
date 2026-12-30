// Runs the built app in jsdom with TensorPass's gateway played, as the SDK's own end to end tests play it: a visitor
// signed in with TensorPass presses "Review it", the played model reads the contract, files two flags (one with a
// wrong quote), files the refused one again, and answers. The test checks the board, the contract and the chat.
import { readFileSync } from 'node:fs';
import { JSDOM, VirtualConsole } from 'jsdom';

const out = new URL('./out/', import.meta.url);
const errors = [];
const virtualConsole = new VirtualConsole();
virtualConsole.on('error', (...args) => errors.push(args.map(String).join(' ')));
virtualConsole.on('jsdomError', (error) => errors.push(`jsdom: ${error.message}`));
const dom = new JSDOM('<!doctype html><html><body><div id="root"></div></body></html>', {
  url: 'http://localhost:4620/', runScripts: 'outside-only', pretendToBeVisual: true, virtualConsole,
});
const { window } = dom;
const requests = [];

const sse = (chunks) => chunks.map((chunk) => `data: ${JSON.stringify(chunk)}\n\n`).join('') + 'data: [DONE]\n\n';
const text = (content) => sse([{ choices: [{ delta: { content }, finish_reason: 'stop' }] }]);
const calls = (list) => sse([{ choices: [{ delta: { tool_calls: list.map((call, index) => ({ index, id: call.id, type: 'function',
  function: { name: call.name, arguments: JSON.stringify(call.arguments) } })) }, finish_reason: 'tool_calls' }] }]);

function model(body) {
  const lastUser = body.messages.map((message) => message.role).lastIndexOf('user');
  const asked = String(body.messages[lastUser].content);
  const tools = body.messages.slice(lastUser).filter((message) => message.role === 'tool');
  if (body.response_format) {
    return text(JSON.stringify({ allow: true, reason: 'Asked for.' }));
  }
  if (/Propose fairer wording/.test(asked)) {
    return tools.length ? text('The new wording for [7.1] is in the contract.') : calls([{ id: 'r1', name: 'propose_redline',
      arguments: { clause_id: '7.1', replacement: 'The Intern shall not use the Company\'s confidential information to compete with it.',
        rationale: 'A post-term restraint is void under Section 27.' } }]);
  }
  if (tools.length === 0) {
    return calls([{ id: 'a1', name: 'read_contract', arguments: {} },
      { id: 'a2', name: 'consult_playbook', arguments: { topics: ['non_compete', 'penalty_bond'] } }]);
  }
  if (tools.length === 2) {
    return calls([{ id: 'b1', name: 'flag_risks', arguments: { flags: [
      { clause_id: '7.1', category: 'non_compete', severity: 'high', title: 'India-wide two-year non-compete',
        quote: 'shall not work for, consult for, or start any business that competes', why: 'It bars you from your field.', ask: 'Delete it.' },
      { clause_id: '3.1', category: 'penalty_bond', severity: 'high', title: 'Flat INR 3 lakh bond',
        quote: 'a penalty of five lakh rupees', why: 'It is a penalty.', ask: 'Tie it to training costs.' },
    ] } }]);
  }
  if (tools.length === 3) {
    return calls([{ id: 'c1', name: 'flag_risks', arguments: { flags: [
      { clause_id: '3.1', category: 'penalty_bond', severity: 'high', title: 'Flat INR 3 lakh bond',
        quote: 'liquidated damages of INR 3,00,000, irrespective of the actual cost', why: 'It is a penalty.', ask: 'Tie it to training costs.' },
    ] } }]);
  }
  return text('I filed 2 risks. The one that matters most is the bond in [3.1].');
}

const CORS = { 'access-control-allow-origin': 'http://localhost:4620' };
window.fetch = async (input, init = {}) => {
  const url = new URL(typeof input === 'string' ? input : input.url, window.location.href);
  const body = init.body ? JSON.parse(init.body) : undefined;
  requests.push(url.pathname);
  if (url.pathname === '/v1/chat/completions') {
    return new Response(model(body), { headers: { ...CORS, 'content-type': 'text/event-stream' } });
  }
  if (url.pathname === '/_plan/web/subscription') {
    return Response.json({ status: 'active', plans: [] }, { headers: CORS });
  }
  return Response.json({}, { headers: CORS });
};
window.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
window.ResizeObserver = class { observe() {} unobserve() {} disconnect() {} };
window.IntersectionObserver = class { observe() {} unobserve() {} disconnect() {} };
window.HTMLElement.prototype.scrollIntoView = function scrollIntoView() {};
window.HTMLElement.prototype.scrollTo = function scrollTo() {};
window.Element.prototype.scrollTo = function scrollTo() {};
window.Element.prototype.scrollBy = function scrollBy() {};
window.navigator.sendBeacon = () => true;
for (const name of ['TextEncoder', 'TextDecoder', 'ReadableStream', 'TransformStream', 'WritableStream', 'Response',
  'Request', 'Headers', 'AbortController', 'AbortSignal', 'structuredClone', 'BroadcastChannel', 'TextDecoderStream']) {
  if (globalThis[name]) {
    window[name] = globalThis[name];
  }
}
Object.defineProperty(window, 'crypto', { value: globalThis.crypto });
window.localStorage.setItem('aiconnect:web-account', JSON.stringify({
  account: 'tensorpass', accessToken: 'tpp-1', refreshToken: 'tpr-1', expiresAt: Date.now() + 600_000,
}));

window.eval(readFileSync(new URL('app.js', out), 'utf8'));
const { document } = window;
const wait = async (check, what, ms = 8000) => {
  const until = Date.now() + ms;
  while (Date.now() < until) {
    if (check()) {
      return;
    }
    await new Promise((resolve) => setTimeout(resolve, 50));
  }
  throw new Error(`Timed out waiting for ${what}. Errors: ${errors.join(' | ')}\nBody: ${document.body.textContent.slice(0, 1500)}`);
};

await wait(() => document.querySelectorAll('.clause').length > 10, 'the contract');
console.log('clauses shown:', document.querySelectorAll('.clause').length);
await wait(() => document.querySelector('.account-dot'), 'the connected badge');
console.log('account:', document.querySelector('.account').textContent.trim());
const review = [...document.querySelectorAll('button')].find((button) => button.textContent === 'Review it');
review.click();
await wait(() => document.querySelectorAll('.note').length === 2 && /bond in/.test(document.body.textContent), 'two flags and the answer');
const flags = [...document.querySelectorAll('.note h3')].map((heading) => heading.textContent);
console.log('flags on the board:', flags);
console.log('tally:', document.querySelector('.tally').textContent);
console.log('highlighted quotes:', [...document.querySelectorAll('mark.hl')].map((mark) => mark.textContent));
console.log('flagged clauses:', [...document.querySelectorAll('.clause.is-flagged .clause-id')].map((id) => id.textContent));
const answer = [...document.querySelectorAll('.aic-answer')].at(-1)?.textContent;
console.log('answer:', answer);
console.log('requests:', requests.filter((path) => path === '/v1/chat/completions').length, 'chat requests');
const unexpected = errors.filter((error) => !/Not implemented|navigation/.test(error));
if (unexpected.length) {
  console.log('errors:', unexpected);
}
if (flags.length !== 2 || document.querySelectorAll('mark.hl-high').length !== 2) {
  throw new Error('The review did not reach the board.');
}

// A redline waits for Approve on its card, then shows in the contract, marked up.
[...document.querySelectorAll('.note')].find((note) => /non-compete/.test(note.textContent))
  .querySelector('button.text-button').click();
await wait(() => document.querySelector('.aic-approval[data-state="pending"]'), 'the approval card');
const card = document.querySelector('.aic-approval[data-state="pending"]');
console.log('approval card:', card.textContent.replace(/\s+/g, ' ').slice(0, 220));
if (document.querySelector('ins')) {
  throw new Error('The redline showed before Approve.');
}
await new Promise((resolve) => setTimeout(resolve, 700));
[...card.querySelectorAll('button')].find((button) => button.textContent === 'Approve').click();
await wait(() => document.querySelector('#clause-7\\.1 ins'), 'the redline in the contract');
console.log('redline:', document.querySelector('#clause-7\\.1 ins').textContent);

// The benchmark runs the same agent on each sample and scores it.
window.location.hash = '#benchmark';
await wait(() => [...document.querySelectorAll('button')].some((button) => /Run the benchmark/.test(button.textContent)), 'the run button');
[...document.querySelectorAll('button')].find((button) => /Run the benchmark/.test(button.textContent)).click();
await wait(() => document.querySelector('.standings li'), 'the benchmark results', 15000);
console.log('scores:', [...document.querySelectorAll('.figures div')].map((figure) => figure.textContent).join(' | '));
console.log('headline:', document.querySelector('.scoresheet-head h1').textContent);
console.log('standing:', document.querySelector('.standings li').textContent);
console.log('SMOKE OK');
window.close();
process.exit(0);
