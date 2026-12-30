// The benchmark end to end through AI Connect's real tool loop, with a played model in place of the visitor's: it
// reads the contract, consults the playbook, files its flags with one bad quote, files that one again once it is
// refused, and ends.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { ChatRequest, ChatResponse, ProviderSession } from '@tensorpass/aiconnect';
import { SAMPLES } from '../data/contracts.ts';
import { findClause, parseContract } from './clauses.ts';
import { runBenchmark } from './benchmark.ts';

// A model that knows the answer key: it quotes each planted clause's first words, gets one quote wrong on purpose,
// and fixes it after the refusal.
function playedModel(): ProviderSession & { requests: ChatRequest[] } {
  const requests: ChatRequest[] = [];
  let call = 0;
  const reply = (content: string, toolCalls?: { name: string; arguments: Record<string, unknown> }[]): ChatResponse => ({
    message: { role: 'assistant', content, ...(toolCalls && {
      toolCalls: toolCalls.map((toolCall) => ({ id: `c${(call += 1)}`, ...toolCall })) }) },
    finishReason: toolCalls ? 'toolCalls' : 'stop',
    model: 'played-1',
  });
  return {
    providerId: 'played',
    model: 'played-1',
    requests,
    async chat(request) {
      requests.push(request);
      const system = String(request.messages[0].content);
      const sample = SAMPLES.find((one) => system.includes(one.reviewFor))!;
      const contract = parseContract(sample.text);
      const tools = request.messages.filter((message) => message.role === 'tool');
      const quoteOf = (id: string) => findClause(contract, id)!.text.split(' ').slice(0, 6).join(' ');
      const flag = (id: string, quote = quoteOf(id)) => {
        const issue = sample.gold.find((one) => one.clauseId === id)!;
        return { clause_id: id, category: issue.category, severity: issue.severity, title: issue.note, quote,
          why: 'It hurts.', ask: 'Ask for less.' };
      };
      if (tools.length === 0) {
        return reply('', [{ name: 'read_contract', arguments: {} },
          { name: 'consult_playbook', arguments: { topics: ['payment', 'non_compete'] } }]);
      }
      if (tools.length === 2) {
        const [first, ...rest] = sample.gold.map((issue) => issue.clauseId);
        return reply('Filing.', [{ name: 'flag_risks',
          arguments: { flags: [flag(first, 'words this clause never says'), ...rest.map((id) => flag(id))] } }]);
      }
      if (tools.length === 3) {
        return reply('', [{ name: 'flag_risks', arguments: { flags: [flag(sample.gold[0].clauseId)] } }]);
      }
      return reply('Done: all risks filed.');
    },
  };
}

test('the benchmark scores a model that finds every planted problem, and counts its one bad quote', async () => {
  const model = playedModel();
  const progress: string[] = [];
  const run = await runBenchmark({ session: model, samples: SAMPLES, model: 'Played model',
    onProgress: (done, current) => progress.push(`${done.length}:${current?.id ?? 'end'}`) });
  assert.deepEqual(progress, ['0:internship', '1:saas', '2:freelance', '3:end']);
  assert.equal(run.model, 'Played model');
  assert.equal(run.totals.recall, 1);
  assert.equal(run.totals.precision, 1);
  assert.equal(run.totals.severity, 1);
  const attempts = SAMPLES.reduce((sum, sample) => sum + sample.gold.length + 1, 0);
  assert.equal(run.totals.grounding, (attempts - 3) / attempts);
  for (const contract of run.contracts) {
    assert.equal(contract.error, undefined);
    assert.equal(contract.stats.quoteRejections, 1);
  }
  // The refusal reached the model as the tool's result, so it could correct itself.
  const refused = model.requests.flatMap((request) => request.messages)
    .find((message) => message.role === 'tool' && String(message.content).includes('refused'));
  assert.ok(refused);
});

test('a model that fails part way keeps the flags it filed and reports the error', async () => {
  const session: ProviderSession = {
    providerId: 'played', model: 'flaky',
    async chat() {
      throw new Error('The provider is busy.');
    },
  };
  const run = await runBenchmark({ session, samples: SAMPLES.slice(0, 1) });
  assert.match(run.contracts[0].error ?? '', /busy/);
  assert.equal(run.totals.recall, 0);
});
