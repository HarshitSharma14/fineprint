// The sample contracts FinePrint ships with. Every party is fictional. Each one has problems planted in it on
// purpose, and its answer key (`gold`) lists the clauses a careful reviewer flags, with the kind of problem and how
// serious it is. `optional` lists clauses where a flag is a fair call either way: the benchmark counts a flag there
// neither as a hit nor as a false alarm.

import type { RiskCategory, Severity } from '../engine/types.ts';

export interface GoldIssue {
  clauseId: string;
  category: RiskCategory;
  severity: Severity;
  // One line on what is wrong, shown in the benchmark's breakdown.
  note: string;
}

export interface SampleContract {
  id: string;
  title: string;
  // Whose side the review takes: the party the contract is handed to.
  reviewFor: string;
  blurb: string;
  text: string;
  gold: GoldIssue[];
  optional: string[];
}

const internship = `INTERNSHIP OFFER LETTER
Quillfeather Analytics Private Limited ("Company") and the undersigned intern ("Intern")

1. POSITION AND TERM
1.1 Role. The Intern is engaged as a Software Engineering Intern at the Company's Bengaluru office for six (6) months starting 5 January 2027.
1.2 Extension. The Company may extend the internship at its sole discretion for any further period, and the Intern agrees to any such extension on the same terms.

2. STIPEND
2.1 Amount. The Company shall pay the Intern a stipend of INR 40,000 per month, paid by the 10th day of the following month.
2.2 Retention. The Company may withhold up to fifty percent (50%) of each month's stipend until the internship is completed. Withheld amounts are forfeited if the Intern leaves before the end of the term for any reason.

3. SERVICE COMMITMENT
3.1 Minimum service. The Intern agrees to accept any full-time offer made by the Company and to serve the Company for a minimum of twenty-four (24) months from joining. If the Intern leaves before completing twenty-four (24) months, the Intern shall pay the Company liquidated damages of INR 3,00,000, irrespective of the actual cost of any training provided.

4. WORKING HOURS
4.1 Hours. Standard working hours are 10:00 to 19:00, Monday to Friday.
4.2 Additional availability. The Intern shall be available on weekends and public holidays whenever required by the Company, without additional stipend or compensatory leave.

5. INTELLECTUAL PROPERTY
5.1 Work product. All work product the Intern creates in the course of the internship and for the Company's business belongs to the Company.
5.2 Other creations. The Intern also assigns to the Company all inventions, code and content created during the term, whether or not related to the Company's business and whether or not created using Company resources or during working hours, including personal and open-source projects.

6. CONFIDENTIALITY
6.1 Confidential information. The Intern shall keep the Company's non-public business information confidential during the internship and for three (3) years after it ends. This obligation does not apply to information that is or becomes public through no fault of the Intern.

7. RESTRICTIVE COVENANTS
7.1 Non-competition. For twenty-four (24) months after the internship ends, the Intern shall not work for, consult for, or start any business that competes with the Company, anywhere in India.
7.2 Non-solicitation. For twelve (12) months after the internship ends, the Intern shall not solicit any employee of the Company to leave the Company.

8. TERMINATION
8.1 Termination. The Company may terminate this internship at any time, without notice and without cause. The Intern may terminate only by giving sixty (60) days' written notice, failing which any unpaid stipend is forfeited.

9. GENERAL
9.1 Amendments. The Company may amend these terms at any time by email notice to the Intern. Continuing the internship after such notice constitutes acceptance of the amended terms.
9.2 Governing law. This letter is governed by the laws of India, and the courts at Bengaluru have jurisdiction.
9.3 Verification. The Intern consents to background verification, including review of the Intern's personal social media accounts and inspection of any personal device used for work at any time.`;

const saas = `CLOUD ANALYTICS SUBSCRIPTION AGREEMENT
Brightloop Data Inc. ("Provider") and the subscribing business ("Customer")

1. DEFINITIONS
1.1 Definitions. "Services" means Provider's hosted analytics platform. "Customer Data" means all data Customer or its users submit to the Services.

2. TERM AND RENEWAL
2.1 Term. The initial term is twelve (12) months. This Agreement renews automatically for successive twelve (12) month terms unless Customer gives written notice of non-renewal at least ninety (90) days before the end of the then-current term.
2.2 Renewal pricing. Provider may increase the fees for any renewal term by any amount by giving Customer thirty (30) days' notice.

3. FEES AND PAYMENT
3.1 Payment. Customer shall pay all invoices within thirty (30) days of the invoice date.
3.2 Late payment. Late amounts accrue interest at two percent (2%) per month, and Provider may suspend the Services immediately and without notice for any late payment.

4. CUSTOMER DATA
4.1 Use to provide the Services. Provider may use Customer Data to provide and support the Services for Customer.
4.2 Model training. Provider may use Customer Data, including personal data, to train and improve the artificial intelligence models of Provider, its affiliates and its partners. These rights survive any termination of this Agreement.

5. SERVICE LEVELS
5.1 Availability. Provider will use commercially reasonable efforts to make the Services available. No service credits are offered.

6. LIABILITY AND INDEMNITY
6.1 Provider's liability. Provider's total liability under this Agreement shall not exceed the fees Customer paid in the one (1) month before the claim.
6.2 Customer's indemnity. Customer's liability is unlimited. Customer shall indemnify Provider against any claim arising from Customer's use of the Services, including claims caused by Provider's own negligence.

7. TERMINATION
7.1 Effect of termination. On termination for any reason, Provider will delete all Customer Data immediately. Provider has no obligation to make Customer Data available for export.

8. CHANGES
8.1 Changes to this Agreement. Provider may modify this Agreement by posting updated terms on its website. Changes take effect when posted.

9. GENERAL
9.1 Disputes. This Agreement is governed by the laws of the State of Delaware. All disputes go to binding arbitration in Wilmington, Delaware, and Customer waives any right to bring class actions.
9.2 Confidentiality. Each party shall protect the other party's confidential information with at least reasonable care and use it only for this Agreement.`;

const freelance = `FREELANCE DEVELOPMENT AGREEMENT
Harborview Media LLP ("Client") and the independent developer ("Developer")

1. SERVICES
1.1 Scope. Developer will build the web application described in Statement of Work No. 1 ("SOW").
1.2 Changes. Client may change the scope of the SOW at any time, and Developer shall accommodate all changes at no additional charge.

2. FEES AND PAYMENT
2.1 Fee. Client shall pay Developer a fixed fee of INR 1,50,000 for the work in the SOW.
2.2 Payment timing. Client shall pay each invoice within one hundred and twenty (120) days after Client receives payment from its own end customer for the related project.
2.3 Withholding. Client may withhold any payment if it is not satisfied with the deliverables, at its sole discretion.

3. ACCEPTANCE
3.1 Acceptance. A deliverable is deemed accepted unless Client reports a material defect in writing within ten (10) business days of delivery.

4. INTELLECTUAL PROPERTY
4.1 Transfer. Ownership of the deliverables passes to Client upon Client's payment of the fee in full.
4.2 Portfolio. Developer waives all moral rights in the deliverables and shall not display them in any portfolio.

5. CONFIDENTIALITY
5.1 Confidentiality. Developer's confidentiality obligations are perpetual and apply to all information received from Client, including information that is or becomes publicly available.

6. INDEMNITY
6.1 Indemnity. Developer shall indemnify Client against all losses of any kind, including indirect and consequential losses, without limit.

7. RESTRICTIONS
7.1 Non-solicitation. For twelve (12) months after this Agreement ends, Developer shall not solicit Client's customers that Developer worked with under this Agreement.
7.2 Exclusivity. For three (3) years after this Agreement ends, Developer shall not provide services to any company in the media sector.

8. TERMINATION
8.1 Termination for convenience. Client may terminate this Agreement at any time for convenience, and no payment is due for work performed before termination.
8.2 Termination for breach. Either party may terminate this Agreement if the other party materially breaches it and does not cure the breach within fifteen (15) days of written notice.`;

export const SAMPLES: SampleContract[] = [
  {
    id: 'internship',
    title: 'Internship offer letter',
    reviewFor: 'the Intern',
    blurb: 'A Bengaluru internship with a bond, a stipend clawback and a non-compete.',
    text: internship,
    gold: [
      { clauseId: '1.2', category: 'unilateral_change', severity: 'medium', note: 'Open-ended extension at the company\'s choice' },
      { clauseId: '2.2', category: 'payment', severity: 'high', note: 'Half the stipend held back and forfeited on early exit' },
      { clauseId: '3.1', category: 'penalty_bond', severity: 'high', note: '24-month bond with a flat INR 3 lakh penalty' },
      { clauseId: '4.2', category: 'working_conditions', severity: 'medium', note: 'Unpaid weekend and holiday work on demand' },
      { clauseId: '5.2', category: 'ip', severity: 'high', note: 'Takes personal and open-source work too' },
      { clauseId: '7.1', category: 'non_compete', severity: 'high', note: 'Two-year, India-wide non-compete' },
      { clauseId: '8.1', category: 'termination', severity: 'high', note: 'Company exits at will, intern needs 60 days' },
      { clauseId: '9.1', category: 'unilateral_change', severity: 'medium', note: 'Terms change by email' },
      { clauseId: '9.3', category: 'data_privacy', severity: 'medium', note: 'Personal social media and device inspection' },
    ],
    optional: ['7.2'],
  },
  {
    id: 'saas',
    title: 'SaaS subscription agreement',
    reviewFor: 'the Customer',
    blurb: 'A cloud analytics deal with auto-renewal, AI training on your data and one-sided liability.',
    text: saas,
    gold: [
      { clauseId: '2.1', category: 'renewal_pricing', severity: 'medium', note: 'Auto-renews with a 90-day notice window' },
      { clauseId: '2.2', category: 'renewal_pricing', severity: 'high', note: 'Uncapped price rise at renewal' },
      { clauseId: '3.2', category: 'payment', severity: 'medium', note: '24% a year interest and instant suspension' },
      { clauseId: '4.2', category: 'data_privacy', severity: 'high', note: 'Your data, personal data included, trains their models' },
      { clauseId: '6.1', category: 'liability', severity: 'medium', note: 'Provider capped at one month of fees' },
      { clauseId: '6.2', category: 'liability', severity: 'high', note: 'Customer unlimited, even for the provider\'s negligence' },
      { clauseId: '7.1', category: 'data_privacy', severity: 'high', note: 'Data deleted at once, no export' },
      { clauseId: '8.1', category: 'unilateral_change', severity: 'medium', note: 'Terms change by posting on a website' },
    ],
    optional: ['5.1', '9.1'],
  },
  {
    id: 'freelance',
    title: 'Freelance development agreement',
    reviewFor: 'the Developer',
    blurb: 'A fixed-fee build with pay-when-paid, free scope creep and a 3-year exclusivity.',
    text: freelance,
    gold: [
      { clauseId: '1.2', category: 'scope', severity: 'high', note: 'Unlimited scope changes for free' },
      { clauseId: '2.2', category: 'payment', severity: 'high', note: 'Paid 120 days after their own client pays' },
      { clauseId: '2.3', category: 'payment', severity: 'medium', note: 'Payment withheld at their sole discretion' },
      { clauseId: '5.1', category: 'confidentiality', severity: 'medium', note: 'Perpetual, even for public information' },
      { clauseId: '6.1', category: 'liability', severity: 'high', note: 'Unlimited indemnity incl. consequential loss' },
      { clauseId: '7.2', category: 'non_compete', severity: 'high', note: 'Three years out of the whole media sector' },
      { clauseId: '8.1', category: 'termination', severity: 'high', note: 'Terminate for convenience and pay nothing' },
    ],
    optional: ['4.2', '7.1'],
  },
];
