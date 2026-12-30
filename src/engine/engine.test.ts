import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SAMPLES } from '../data/contracts.ts';
import { findClause, normalizeClauseId, parseContract } from './clauses.ts';
import { quoteFound } from './quote.ts';
import { searchClauses } from './search.ts';
import { scoreReview } from './scoring.ts';
import { ReviewStore } from './store.ts';
import { reviewTools } from './tools.ts';

test('every sample parses into its numbered clauses, and every key clause exists', () => {
  for (const sample of SAMPLES) {
    const contract = parseContract(sample.text, sample.title, sample.reviewFor);
    assert.ok(contract.clauses.length >= 12, `${sample.id} has ${contract.clauses.length} clauses`);
    for (const id of [...sample.gold.map((issue) => issue.clauseId), ...sample.optional]) {
      assert.ok(findClause(contract, id), `${sample.id} lacks ${id}`);
    }
  }
  const internship = parseContract(SAMPLES[0].text);
  const bond = findClause(internship, '3.1')!;
  assert.equal(bond.section, 'SERVICE COMMITMENT');
  assert.equal(bond.title, 'Minimum service');
  assert.match(internship.preamble, /Quillfeather/);
});

test('a contract with no numbers is split into paragraphs', () => {
  const contract = parseContract('The tenant pays rent monthly.\n\nThe landlord may enter at any time without notice.');
  assert.deepEqual(contract.clauses.map((clause) => clause.id), ['P1', 'P2']);
});

test('clause numbers are read in the forms models write them', () => {
  assert.equal(normalizeClauseId('§ 3.1'), '3.1');
  assert.equal(normalizeClauseId('Clause 7.2.'), '7.2');
  assert.equal(normalizeClauseId('p4'), 'P4');
});

test('a quote must be in the clause, give or take case, spacing, quote marks and ellipses', () => {
  const clause = 'The Intern shall pay the Company liquidated damages of INR 3,00,000, irrespective of the actual cost.';
  assert.ok(quoteFound('liquidated damages of INR 3,00,000', clause));
  assert.ok(quoteFound('“The Intern shall pay” … irrespective of the  actual cost', clause));
  assert.ok(!quoteFound('a penalty of three lakh rupees', clause));
  assert.ok(!quoteFound('the', clause));
});

test('search finds the clause about notice', () => {
  const contract = parseContract(SAMPLES[0].text);
  const [first] = searchClauses(contract.clauses, 'notice to terminate');
  assert.equal(first.clause.id, '8.1');
});

test('flag_risks keeps a flag with an exact quote and refuses one whose quote the clause does not hold', async () => {
  const store = new ReviewStore(parseContract(SAMPLES[0].text, 'Offer', 'the Intern'));
  const tools = reviewTools(store);
  const result = await tools.callTool('flag_risks', { flags: [
    { clause_id: '§7.1', category: 'non_compete', severity: 'HIGH', title: 'India-wide non-compete',
      quote: 'shall not work for, consult for, or start any business that competes', why: 'w', ask: 'a' },
    { clause_id: '3.1', category: 'penalty_bond', severity: 'high', title: 'Bond',
      quote: 'a penalty of five lakh', why: 'w', ask: 'a' },
  ] });
  assert.match(String(result), /7\.1: filed \(high, quote verified\)/);
  assert.match(String(result), /3\.1: refused/);
  const { flags, stats } = store.get();
  assert.deepEqual(flags.map((flag) => flag.clauseId), ['7.1']);
  assert.deepEqual(stats, { flagAttempts: 2, quoteRejections: 1, toolCalls: 1 });
});

test('the benchmark tools offer no redline, and an unknown tool throws', async () => {
  const store = new ReviewStore(parseContract(SAMPLES[1].text));
  const tools = reviewTools(store, { redlines: false });
  assert.ok(!(await tools.listTools()).some((tool) => tool.name === 'propose_redline'));
  await assert.rejects(tools.callTool('propose_redline', {}), /Unknown tool/);
});

test('scoring counts optional clauses neither way', () => {
  const sample = SAMPLES[0];
  const flag = (clauseId: string, severity: 'high' | 'medium' = 'high') => ({ clauseId, severity,
    category: 'other' as const, title: '', quote: '', why: '', ask: '' });
  const score = scoreReview([flag('3.1'), flag('7.1'), flag('7.2'), flag('6.1')], sample.gold, sample.optional,
    { flagAttempts: 4, quoteRejections: 0, toolCalls: 2 });
  assert.equal(score.caught.length, 2);
  assert.equal(score.falseAlarms.length, 1);
  assert.equal(score.neutral.length, 1);
  assert.equal(score.precision, 2 / 3);
  assert.equal(score.recall, 2 / 9);
  assert.equal(score.severityMatches, 2);
});

test('a verified quote is located in the clause, piece by piece', async () => {
  const { locateQuote } = await import('./quote.ts');
  const clause = 'The Intern shall pay the Company "liquidated damages" of INR 3,00,000, irrespective of cost.';
  const [[start, end]] = locateQuote('liquidated damages of INR 3,00,000', clause)!;
  assert.equal(clause.slice(start, end), 'liquidated damages" of INR 3,00,000');
  const pieces = locateQuote('The Intern shall pay … irrespective of cost', clause)!;
  assert.deepEqual(pieces.map(([from, to]) => clause.slice(from, to)), ['The Intern shall pay', 'irrespective of cost']);
  assert.equal(locateQuote('a penalty of five lakh', clause), null);
});

test('every example flag quotes its clause word for word', async () => {
  const { EXAMPLE_FLAGS, EXAMPLE_SAMPLE } = await import('../data/example.ts');
  const sample = SAMPLES.find((one) => one.id === EXAMPLE_SAMPLE)!;
  const contract = parseContract(sample.text);
  for (const flag of EXAMPLE_FLAGS) {
    assert.ok(quoteFound(flag.quote, findClause(contract, flag.clauseId)!.text), flag.clauseId);
  }
});
