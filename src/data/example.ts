// A finished review of the internship letter, written by hand for the demo, so a visitor sees what the marks look
// like before connecting an AI. The page labels it as an example; the agent's own review replaces it.
import type { RiskFlag } from '../engine/types.ts';

export const EXAMPLE_SAMPLE = 'internship';

export const EXAMPLE_FLAGS: RiskFlag[] = [
  { clauseId: '3.1', category: 'penalty_bond', severity: 'high', title: 'A two-year bond with a flat penalty',
    quote: 'liquidated damages of INR 3,00,000, irrespective of the actual cost of any training provided',
    why: 'You would owe three lakh rupees for leaving, whatever training you actually received.',
    ask: 'Repay only documented training costs, reducing each month, and nothing if they end the contract.' },
  { clauseId: '7.1', category: 'non_compete', severity: 'high', title: 'An India-wide non-compete',
    quote: 'shall not work for, consult for, or start any business that competes with the Company, anywhere in India',
    why: 'It bars you from your field for two years. Section 27 of the Indian Contract Act makes such restraints void.',
    ask: 'Delete the restraint after the internship ends.' },
  { clauseId: '5.2', category: 'ip', severity: 'high', title: 'Takes your personal projects too',
    quote: 'whether or not related to the Company\'s business',
    why: 'Your side projects and open-source work during the six months would belong to the company.',
    ask: 'Limit the assignment to work made for the company\'s business.' },
  { clauseId: '2.2', category: 'payment', severity: 'high', title: 'Half the stipend held back',
    quote: 'Withheld amounts are forfeited if the Intern leaves before the end of the term for any reason',
    why: 'Leaving early for any reason, even illness, costs you half of every month already worked.',
    ask: 'Pay the full stipend monthly for work done.' },
  { clauseId: '8.1', category: 'termination', severity: 'high', title: 'They can end it at once, you need 60 days',
    quote: 'may terminate this internship at any time, without notice and without cause',
    why: 'The notice is one-sided, and missing yours forfeits pay you have earned.',
    ask: 'Make notice mutual and short, and pay for all work done.' },
  { clauseId: '4.2', category: 'working_conditions', severity: 'medium', title: 'Unpaid weekends on demand',
    quote: 'without additional stipend or compensatory leave',
    why: 'Weekend and holiday work can be required with nothing given back.',
    ask: 'Make extra days voluntary and give leave in return.' },
  { clauseId: '9.3', category: 'data_privacy', severity: 'medium', title: 'Checks on your personal accounts',
    quote: 'review of the Intern\'s personal social media accounts and inspection of any personal device',
    why: 'Inspection of personal devices at any time goes well beyond a background check.',
    ask: 'Limit verification to education and identity, and drop device inspection.' },
  { clauseId: '9.1', category: 'unilateral_change', severity: 'medium', title: 'Terms change by email',
    quote: 'may amend these terms at any time by email notice',
    why: 'Any term, including the stipend, could change without your agreement.',
    ask: 'Changes only in writing signed by both sides.' },
  { clauseId: '1.2', category: 'unilateral_change', severity: 'low', title: 'Extension at their choice',
    quote: 'at its sole discretion for any further period',
    why: 'The internship could be stretched with no end date you agreed to.',
    ask: 'Extensions only by mutual written agreement.' },
];
