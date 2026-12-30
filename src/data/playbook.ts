// FinePrint's review playbook: for each kind of clause, what to look for, what a fair version says and what to ask
// for. The model reads it through the `consult_playbook` tool, so its advice rests on the same checklist every time.
// This is general information to help a reader spot problems, not legal advice.

import type { RiskCategory } from '../engine/types.ts';

export interface PlaybookEntry {
  category: RiskCategory;
  name: string;
  lookFor: string[];
  fairVersion: string;
  ask: string;
  // A note for contracts under Indian law, where FinePrint's sample contracts sit.
  india?: string;
}

export const PLAYBOOK: PlaybookEntry[] = [
  {
    category: 'non_compete',
    name: 'Non-compete and exclusivity',
    lookFor: ['a ban on working for competitors after the contract ends', 'a whole country or sector as the area',
      'a length over 6 to 12 months', 'no pay for the restricted period'],
    fairVersion: 'No restraint after the contract ends, or a short one limited to named direct competitors and paid for.',
    ask: 'Delete the post-term restraint, or narrow it to named competitors for a few months with garden-leave pay.',
    india: 'Section 27 of the Indian Contract Act, 1872 makes agreements in restraint of a lawful profession, trade or '
      + 'business void, with a narrow exception for the sale of goodwill. Indian courts have generally refused to '
      + 'enforce post-employment non-competes, though a restraint during the contract can stand.',
  },
  {
    category: 'penalty_bond',
    name: 'Service bonds, lock-ins and penalties',
    lookFor: ['a minimum service period with a fixed amount to pay on leaving',
      'an amount not tied to real training costs', 'the words "irrespective of actual" cost or loss'],
    fairVersion: 'Repay only the documented cost of specific training, reducing month by month, and nothing if the other side ends the contract.',
    ask: 'Tie any repayment to documented training costs, pro-rated, and drop it if the company terminates.',
    india: 'Under Section 74 of the Indian Contract Act, a party can recover only reasonable compensation up to the '
      + 'stated amount, so a flat penalty unrelated to real loss is open to challenge. Bonds linked to genuine '
      + 'training costs are more likely to be upheld.',
  },
  {
    category: 'payment',
    name: 'Payment, withholding and late fees',
    lookFor: ['pay-when-paid or pay-if-paid terms', 'payment terms over 45 to 60 days',
      'withholding or forfeiting earned money', '"sole discretion" over whether to pay', 'interest over about 18% a year'],
    fairVersion: 'Fixed payment dates for work done, a short window to dispute an invoice in writing, and reasonable late interest.',
    ask: 'Pay within 30 days of invoice whatever the client\'s own customer does, and no withholding of earned amounts.',
    india: 'A supplier registered as a micro or small enterprise (Udyam) can rely on the MSMED Act, 2006, which caps '
      + 'agreed payment terms at 45 days and adds compound interest on late payment.',
  },
  {
    category: 'termination',
    name: 'Termination',
    lookFor: ['one side can end at will while the other needs long notice', 'no payment for work already done',
      'forfeiture of money on termination'],
    fairVersion: 'The same notice period for both sides, and payment for all work done up to the end date.',
    ask: 'Make notice mutual and pay for work performed to the termination date.',
  },
  {
    category: 'ip',
    name: 'Intellectual property',
    lookFor: ['assignment of work unrelated to the job', 'personal or open-source projects included',
      'ownership passing before payment', 'a ban on showing the work in a portfolio'],
    fairVersion: 'The client owns only what is made for it, once it has paid. Personal and prior work stays with its author.',
    ask: 'Limit the assignment to work made for the company\'s business, and carve out personal, prior and open-source work.',
  },
  {
    category: 'liability',
    name: 'Liability caps and indemnities',
    lookFor: ['unlimited liability for one side only', 'a cap far below the contract value',
      'indemnity for the other side\'s own negligence', 'indirect or consequential losses included'],
    fairVersion: 'A mutual cap, often the fees of the last 12 months, with indemnities limited to each party\'s own breach or fault.',
    ask: 'Make the cap mutual at 12 months of fees and limit indemnity to losses caused by your own breach.',
  },
  {
    category: 'data_privacy',
    name: 'Data and privacy',
    lookFor: ['use of your data to train AI models', 'rights that survive termination', 'no export before deletion',
      'access to personal accounts or devices'],
    fairVersion: 'Data is used only to provide the service, can be exported for 30 days after termination, and then deleted.',
    ask: 'No training on your data without opt-in consent, and 30 days to export before deletion.',
    india: 'The Digital Personal Data Protection Act, 2023 expects personal data to be processed for a specified, '
      + 'lawful purpose with consent or another lawful ground.',
  },
  {
    category: 'renewal_pricing',
    name: 'Renewal and pricing',
    lookFor: ['automatic renewal with a long notice window', 'uncapped price increases', 'short notice of a price rise'],
    fairVersion: 'Renewal reminders, 30 days\' notice to cancel, and increases capped at a fixed percentage or inflation.',
    ask: 'Cap renewal increases at 5 to 7% and shorten the non-renewal notice to 30 days.',
  },
  {
    category: 'unilateral_change',
    name: 'One-sided changes',
    lookFor: ['terms changed by email or by posting on a website', 'acceptance by continuing',
      'extensions at one side\'s sole discretion'],
    fairVersion: 'Changes only in writing signed by both parties.',
    ask: 'Require written agreement from both sides for any change or extension.',
  },
  {
    category: 'confidentiality',
    name: 'Confidentiality',
    lookFor: ['no end date', 'public information included', 'no standard exclusions'],
    fairVersion: 'A set period such as 2 to 5 years, with the usual exclusions for public, already known or independently developed information.',
    ask: 'Add the standard exclusions and a fixed term.',
  },
  {
    category: 'scope',
    name: 'Scope and change requests',
    lookFor: ['scope changes at no charge', 'no change-request process'],
    fairVersion: 'Changes go through a written change request with agreed cost and timeline.',
    ask: 'Add a change-request process: extra work is quoted and approved before it starts.',
  },
  {
    category: 'working_conditions',
    name: 'Hours and working conditions',
    lookFor: ['unpaid overtime, weekends or holidays on demand', 'no compensatory leave'],
    fairVersion: 'Extra hours only by agreement, paid or given back as leave.',
    ask: 'Make weekend or holiday work voluntary and compensated.',
  },
  {
    category: 'dispute',
    name: 'Governing law and disputes',
    lookFor: ['a far-away forum for one side', 'mandatory arbitration with class-action waivers'],
    fairVersion: 'A neutral or local forum, and costs that do not shut a smaller party out.',
    ask: 'Move the forum to your city or a neutral seat.',
  },
];

export function playbookFor(topic: string): PlaybookEntry | undefined {
  const wanted = topic.toLowerCase().replace(/[\s-]+/g, '_');
  return PLAYBOOK.find((entry) => entry.category === wanted)
    ?? PLAYBOOK.find((entry) => entry.name.toLowerCase().includes(topic.toLowerCase().trim()));
}
