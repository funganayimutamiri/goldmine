// UK set-up checklist for stage 8. Facts checked against GOV.UK and ICO pages.
// Rules change: every item carries the date it was checked and a date to re-check it by.

export type SetupAppliesTo = 'sole-trader' | 'company' | 'both'
export type SetupSection = 'Choose and register' | 'Tax basics' | 'Run it properly' | 'Coming up'

export interface SetupLink {
  label: string
  url: string
}

export interface SetupItem {
  id: string
  section: SetupSection
  title: string
  body: string
  appliesTo: SetupAppliesTo
  status: 'in force' | 'announced'
  links: SetupLink[]
  lastChecked: string
  reviewBy: string
}

export const SETUP_SECTIONS: SetupSection[] = [
  'Choose and register',
  'Tax basics',
  'Run it properly',
  'Coming up',
]

export const SETUP_LAST_CHECKED = '2026-11-30'

export const UK_SETUP: SetupItem[] = [
  {
    id: 'choose-structure',
    section: 'Choose and register',
    title: 'Choose sole trader or limited company',
    body:
      'Most people start as a sole trader: it is quick and free, and you and the business are the same in law. A limited company is a separate legal body, which means more paperwork and different taxes.',
    appliesTo: 'both',
    status: 'in force',
    links: [
      { label: 'Become a sole trader', url: 'https://www.gov.uk/become-sole-trader' },
      { label: 'Set up a limited company', url: 'https://www.gov.uk/limited-company-formation' },
    ],
    lastChecked: '2026-11-30',
    reviewBy: '2027-11-30',
  },
  {
    id: 'register-self-assessment',
    section: 'Choose and register',
    title: 'Register for Self Assessment',
    body:
      'Register if your trading income is over £1,000 in a tax year (6 April to 5 April). The deadline is 5 October after the end of that tax year, and registering late can mean a penalty.',
    appliesTo: 'sole-trader',
    status: 'in force',
    links: [
      { label: 'Register as a sole trader', url: 'https://www.gov.uk/become-sole-trader/register-sole-trader' },
      { label: 'Register for Self Assessment', url: 'https://www.gov.uk/register-for-self-assessment' },
    ],
    lastChecked: '2026-11-30',
    reviewBy: '2027-04-06',
  },
  {
    id: 'incorporate-company',
    section: 'Choose and register',
    title: 'Register the company with Companies House',
    body:
      'It costs £100 to incorporate online (since 1 February 2026). Directors and people with significant control must verify their identity with Companies House.',
    appliesTo: 'company',
    status: 'in force',
    links: [
      { label: 'Companies House fees', url: 'https://www.gov.uk/government/publications/companies-house-fees' },
      { label: 'Verify your identity', url: 'https://www.gov.uk/guidance/verify-your-identity-for-companies-house' },
    ],
    lastChecked: '2026-11-30',
    reviewBy: '2027-04-01',
  },
  {
    id: 'register-corporation-tax',
    section: 'Choose and register',
    title: 'Register for Corporation Tax',
    body:
      'Tell HMRC within 3 months of the company starting to do business, such as buying, selling, advertising or employing someone. Most companies set this up while incorporating.',
    appliesTo: 'company',
    status: 'in force',
    links: [
      {
        label: 'Corporation Tax: trading and non-trading',
        url: 'https://www.gov.uk/guidance/corporation-tax-trading-and-non-trading',
      },
    ],
    lastChecked: '2026-11-30',
    reviewBy: '2027-04-01',
  },
  {
    id: 'trading-allowance',
    section: 'Tax basics',
    title: 'Know the £1,000 trading allowance',
    body:
      'The first £1,000 of trading income in a tax year is tax-free, and below that you usually do not need to register. You cannot use the allowance as well as claiming your actual expenses.',
    appliesTo: 'sole-trader',
    status: 'in force',
    links: [
      {
        label: 'Tax-free allowances on trading income',
        url: 'https://www.gov.uk/guidance/tax-free-allowances-on-property-and-trading-income',
      },
    ],
    lastChecked: '2026-11-30',
    reviewBy: '2027-04-06',
  },
  {
    id: 'income-tax-ni',
    section: 'Tax basics',
    title: 'Understand Income Tax and National Insurance',
    body:
      'You pay no Income Tax on the first £12,570 of income (frozen until 5 April 2031). Class 4 National Insurance is 6% on profits between £12,570 and £50,270, then 2% above. Class 2 is no longer compulsory; you can pay £3.65 a week voluntarily if profits are under £7,105.',
    appliesTo: 'sole-trader',
    status: 'in force',
    links: [
      {
        label: 'Self-employed National Insurance rates',
        url: 'https://www.gov.uk/self-employed-national-insurance-rates',
      },
    ],
    lastChecked: '2026-11-30',
    reviewBy: '2027-04-06',
  },
  {
    id: 'corporation-tax-rates',
    section: 'Tax basics',
    title: 'Know the Corporation Tax rates',
    body:
      'Companies pay 19% on profits up to £50,000 and 25% on profits over £250,000, with marginal relief in between.',
    appliesTo: 'company',
    status: 'in force',
    links: [{ label: 'Corporation Tax rates', url: 'https://www.gov.uk/corporation-tax-rates' }],
    lastChecked: '2026-11-30',
    reviewBy: '2027-04-01',
  },
  {
    id: 'making-tax-digital',
    section: 'Tax basics',
    title: 'Check when Making Tax Digital applies to you',
    body:
      'If your self-employment and property income before expenses is over £50,000 you must already use it (from 6 April 2026); over £30,000 from 6 April 2027; over £20,000 from 6 April 2028. It means digital records and quarterly updates due 7 August, 7 November, 7 February and 7 May. If you start in 2026/27, the earliest it can apply is April 2028.',
    appliesTo: 'sole-trader',
    status: 'in force',
    links: [
      {
        label: 'Find out if and when you need to use it',
        url: 'https://www.gov.uk/guidance/find-out-if-and-when-you-need-to-use-making-tax-digital-for-income-tax',
      },
      {
        label: 'Penalties',
        url: 'https://www.gov.uk/guidance/penalties-for-making-tax-digital-for-income-tax',
      },
    ],
    lastChecked: '2026-11-30',
    reviewBy: '2027-04-06',
  },
  {
    id: 'vat-threshold',
    section: 'Tax basics',
    title: 'Watch the VAT threshold',
    body:
      'You must register for VAT if your taxable turnover goes over £90,000. You can deregister if it falls below £88,000.',
    appliesTo: 'both',
    status: 'in force',
    links: [{ label: 'VAT thresholds', url: 'https://www.gov.uk/how-vat-works/vat-thresholds' }],
    lastChecked: '2026-11-30',
    reviewBy: '2027-04-01',
  },
  {
    id: 'keep-records',
    section: 'Run it properly',
    title: 'Keep records from day one',
    body:
      'Keep receipts, invoices and bank statements. Sole traders keep records for at least 5 years after the 31 January filing deadline; companies keep them for 6 years.',
    appliesTo: 'both',
    status: 'in force',
    links: [
      {
        label: 'How long to keep records (sole traders)',
        url: 'https://www.gov.uk/self-employed-records/how-long-to-keep-your-records',
      },
      {
        label: 'Company and accounting records',
        url: 'https://www.gov.uk/running-a-limited-company/company-and-accounting-records',
      },
    ],
    lastChecked: '2026-11-30',
    reviewBy: '2027-11-30',
  },
  {
    id: 'data-protection-fee',
    section: 'Run it properly',
    title: 'Check if you need to pay the data protection fee',
    body:
      'Most businesses that handle personal data pay the ICO £52 a year (£5 less by direct debit). You may be exempt if you only use personal data for staff admin, your own marketing or your accounts.',
    appliesTo: 'both',
    status: 'in force',
    links: [
      {
        label: 'Data protection fee',
        url: 'https://ico.org.uk/for-organisations/data-protection-fee/',
      },
    ],
    lastChecked: '2026-11-30',
    reviewBy: '2027-11-30',
  },
  {
    id: 'insurance',
    section: 'Run it properly',
    title: 'Sort out insurance',
    body:
      "Employers' liability insurance is a legal requirement as soon as you employ anyone (at least £5 million of cover; the fine is up to £2,500 a day without it). Other cover, such as public liability, is optional unless a customer or contract asks for it.",
    appliesTo: 'both',
    status: 'in force',
    links: [
      { label: "Employers' liability insurance", url: 'https://www.gov.uk/employers-liability-insurance' },
    ],
    lastChecked: '2026-11-30',
    reviewBy: '2027-11-30',
  },
  {
    id: 'licences',
    section: 'Run it properly',
    title: 'Check if you need a licence',
    body:
      'Some activities, such as selling food or alcohol, need a licence. Search GOV.UK and check with your local council.',
    appliesTo: 'both',
    status: 'in force',
    links: [{ label: 'Find a licence', url: 'https://www.gov.uk/find-licences' }],
    lastChecked: '2026-11-30',
    reviewBy: '2027-11-30',
  },
  {
    id: 'bank-account',
    section: 'Run it properly',
    title: 'Open a business bank account',
    body:
      'Sole traders do not have to, but a separate account makes records much easier. Government guidance says a limited company must have one.',
    appliesTo: 'both',
    status: 'in force',
    links: [
      {
        label: 'Getting a business bank account',
        url: 'https://www.business.gov.uk/support/accounting-tax-cashflow/getting-a-business-bank-account/',
      },
    ],
    lastChecked: '2026-11-30',
    reviewBy: '2027-11-30',
  },
  {
    id: 'universal-credit',
    section: 'Run it properly',
    title: 'On Universal Credit? Talk to your work coach',
    body:
      'You may get a start-up period of up to 12 months where your actual earnings are used, instead of an assumed minimum income. Your work coach agrees it with you.',
    appliesTo: 'both',
    status: 'in force',
    links: [
      { label: 'Self-employment and Universal Credit', url: 'https://www.gov.uk/self-employment-and-universal-credit' },
    ],
    lastChecked: '2026-11-30',
    reviewBy: '2027-04-06',
  },
  {
    id: 'trading-allowance-rise',
    section: 'Coming up',
    title: 'Trading allowance due to rise to £3,000',
    body:
      'Announced in the Budget on 28 October 2026 but not yet law: from 6 April 2027 the trading allowance and the point where you must report trading income are due to rise from £1,000 to £3,000.',
    appliesTo: 'sole-trader',
    status: 'announced',
    links: [
      {
        label: 'Increasing the trading allowance',
        url: 'https://www.gov.uk/government/publications/income-tax-increasing-the-trading-allowance',
      },
    ],
    lastChecked: '2026-11-30',
    reviewBy: '2027-04-06',
  },
  {
    id: 'new-penalties',
    section: 'Coming up',
    title: 'New Self Assessment penalties from April 2027',
    body:
      'From 6 April 2027, late filing earns penalty points instead of fixed fines, and late-payment penalties rise to 4% at day 15 and 4% at day 30.',
    appliesTo: 'sole-trader',
    status: 'in force',
    links: [
      {
        label: 'Penalties for Making Tax Digital for Income Tax',
        url: 'https://www.gov.uk/guidance/penalties-for-making-tax-digital-for-income-tax',
      },
    ],
    lastChecked: '2026-11-30',
    reviewBy: '2027-04-06',
  },
]
