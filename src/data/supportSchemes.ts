// Starter list of support, funding and free help for stage 9.
// Hand-checked against providers' own pages. Schemes open, close and change terms often:
// every entry carries the date it was checked and a date to re-check it by.

export type SchemeKind = 'grant' | 'loan' | 'free help' | 'benefit' | 'space' | 'tax relief'
export type SchemeArea =
  | 'UK'
  | 'Great Britain'
  | 'England'
  | 'South Yorkshire'
  | 'Sheffield'
  | 'Rotherham'
  | 'Doncaster'
  | 'Barnsley'

export interface SupportScheme {
  id: string
  name: string
  provider: string
  kind: SchemeKind
  offer: string
  eligibility: string
  area: SchemeArea
  note?: string
  url: string
  contact?: string
  lastChecked: string
  reviewBy: string
}

export const LOCAL_AREAS: SchemeArea[] = ['South Yorkshire', 'Sheffield', 'Rotherham', 'Doncaster', 'Barnsley']

export const SUPPORT_LAST_CHECKED = '2026-11-30'

const LGF_NOTE = 'Funded to 31 March 2027. Check it is still running after that.'

export const SUPPORT_SCHEMES: SupportScheme[] = [
  // ── UK-wide ────────────────────────────────────────────────
  {
    id: 'start-up-loans',
    name: 'Start Up Loans',
    provider: 'British Business Bank',
    kind: 'loan',
    offer:
      'A personal loan of £500 to £25,000 at 7.5% fixed, repaid over 1 to 5 years, with up to 12 months of free mentoring.',
    eligibility: 'Aged 18 or over, with a UK business that has been trading for less than 5 years.',
    area: 'UK',
    url: 'https://www.gov.uk/apply-start-up-loan',
    lastChecked: '2026-11-30',
    reviewBy: '2027-04-06',
  },
  {
    id: 'kings-trust-enterprise',
    name: 'Enterprise Programme',
    provider: "The King's Trust",
    kind: 'grant',
    offer:
      'A free programme with a mentor. A Test My Business Idea grant of up to £500, and a Start Up Grant of up to £5,000.',
    eligibility: 'Aged 18 to 30, not yet trading or trading for less than a year.',
    area: 'UK',
    url: 'https://www.kingstrust.org.uk/how-we-can-help/support-starting-business',
    lastChecked: '2026-11-30',
    reviewBy: '2027-03-31',
  },
  {
    id: 'unltd-awards',
    name: 'UnLtd Awards',
    provider: 'UnLtd',
    kind: 'grant',
    offer:
      'Up to £8,000 to start a social venture (Starting Up) or up to £18,000 to grow one (Scaling Up), plus support and mentoring.',
    eligibility: 'Social entrepreneurs aged 16 or over.',
    area: 'UK',
    note: 'Not open right now. The next round runs from 6 January to 1 March 2027.',
    url: 'https://unltd.org.uk/awards/',
    lastChecked: '2026-11-30',
    reviewBy: '2027-03-01',
  },
  {
    id: 'hatch-enterprise',
    name: 'Hatch Enterprise programmes',
    provider: 'Hatch Enterprise',
    kind: 'free help',
    offer:
      'Programmes for founders from under-represented groups (small fee, with bursaries). Programme graduates can apply for a New Founder Grant of £1,000 to £5,000.',
    eligibility: 'Founders from under-represented groups, from idea stage onwards.',
    area: 'UK',
    url: 'https://hatchenterprise.org/',
    lastChecked: '2026-11-30',
    reviewBy: '2027-06-30',
  },
  {
    id: 'access-to-work',
    name: 'Access to Work',
    provider: 'Department for Work and Pensions',
    kind: 'benefit',
    offer:
      'Up to £69,260 a year towards support you need because of a disability or health condition, such as equipment, a support worker or travel.',
    eligibility:
      'Disabled people or people with a health condition who are self-employed or about to start. New businesses get 3 years before an earnings test applies.',
    area: 'Great Britain',
    note: 'Applications can take a long time to process, so apply early.',
    url: 'https://www.gov.uk/access-to-work',
    lastChecked: '2026-11-30',
    reviewBy: '2027-04-06',
  },
  {
    id: 'universal-credit-start-up',
    name: 'Universal Credit start-up period',
    provider: 'Department for Work and Pensions',
    kind: 'benefit',
    offer: 'Up to 12 months where your Universal Credit is based on what you actually earn.',
    eligibility: 'People on Universal Credit starting self-employment, agreed with their work coach.',
    area: 'Great Britain',
    url: 'https://www.gov.uk/self-employment-and-universal-credit',
    lastChecked: '2026-11-30',
    reviewBy: '2027-04-06',
  },
  {
    id: 'british-library-bipc',
    name: 'Business & IP Centre',
    provider: 'British Library',
    kind: 'free help',
    offer:
      'Free access to paid market research such as Mintel and IBISWorld, plus workshops and one-to-one sessions, through a network of library centres.',
    eligibility: 'Anyone starting or running a business.',
    area: 'UK',
    url: 'https://www.bl.uk/bipc',
    lastChecked: '2026-11-30',
    reviewBy: '2027-11-30',
  },
  {
    id: 'business-support-service',
    name: 'Business Support Service',
    provider: 'UK Government',
    kind: 'free help',
    offer: 'A free advice line for business questions.',
    eligibility: 'Businesses and people starting one in England.',
    area: 'England',
    url: 'https://www.gov.uk/get-business-support',
    contact: '0800 998 1098 (Monday to Friday, 9am to 6pm)',
    lastChecked: '2026-11-30',
    reviewBy: '2027-11-30',
  },
  {
    id: 'business-gov-uk',
    name: 'business.gov.uk',
    provider: 'Department for Business and Trade',
    kind: 'free help',
    offer: "The government's Business Growth Service, including free Business Academy events.",
    eligibility: 'Anyone starting or running a business.',
    area: 'UK',
    url: 'https://www.business.gov.uk/',
    lastChecked: '2026-11-30',
    reviewBy: '2027-11-30',
  },
  {
    id: 'finance-support-finder',
    name: 'Finance and support finder',
    provider: 'UK Government',
    kind: 'free help',
    offer: 'Official search of around 230 government-backed schemes, filtered by your business.',
    eligibility: 'Anyone starting or running a business.',
    area: 'UK',
    url: 'https://www.gov.uk/business-finance-support',
    lastChecked: '2026-11-30',
    reviewBy: '2027-11-30',
  },
  {
    id: 'hmrc-webinars',
    name: 'HMRC webinars for the self-employed',
    provider: 'HMRC',
    kind: 'free help',
    offer: 'Free live and recorded webinars on tax, record keeping and Making Tax Digital.',
    eligibility: 'Self-employed people and anyone about to start.',
    area: 'UK',
    url: 'https://www.gov.uk/guidance/help-and-support-if-youre-self-employed',
    lastChecked: '2026-11-30',
    reviewBy: '2027-11-30',
  },
  {
    id: 'enterprise-nation',
    name: 'Enterprise Nation',
    provider: 'Enterprise Nation',
    kind: 'free help',
    offer: 'Free guides, templates and events. Its Next Generation community is for 18 to 24 year olds.',
    eligibility: 'Anyone starting or running a small business.',
    area: 'UK',
    url: 'https://www.enterprisenation.com/',
    lastChecked: '2026-11-30',
    reviewBy: '2027-11-30',
  },
  {
    id: 'small-business-rate-relief',
    name: 'Small Business Rate Relief',
    provider: 'Your local council',
    kind: 'tax relief',
    offer:
      'No business rates on premises with a rateable value under £12,000, with partial relief up to £15,000.',
    eligibility: 'Small businesses with business premises in England.',
    area: 'England',
    url: 'https://www.gov.uk/business-rates-relief/small-business-rate-relief',
    lastChecked: '2026-11-30',
    reviewBy: '2027-04-01',
  },

  // ── Sheffield & South Yorkshire ────────────────────────────
  {
    id: 'launchpad-south-yorkshire',
    name: 'Launchpad South Yorkshire',
    provider: 'South Yorkshire councils',
    kind: 'free help',
    offer:
      'Free workshops, an adviser or coach, and one-to-one legal and accounting sessions.',
    eligibility: 'People about to start, businesses under 3 years old, and micro businesses of any age.',
    area: 'South Yorkshire',
    note: LGF_NOTE,
    url: 'https://launchpadsouthyorkshire.co.uk/',
    contact: '0800 952 0002',
    lastChecked: '2026-11-30',
    reviewBy: '2027-03-31',
  },
  {
    id: 'business-sheffield',
    name: 'Business Sheffield',
    provider: 'Sheffield City Council',
    kind: 'free help',
    offer:
      'Free start-up and growth advisers, workshops, and Tech Scale-Up Advisors for tech start-ups.',
    eligibility: 'People starting or running a business in Sheffield.',
    area: 'Sheffield',
    note: `${LGF_NOTE} The phone line is not staffed some weeks, so email if you can't get through.`,
    url: 'https://welcometosheffield.co.uk/business/help-for-local-businesses/start-or-grow-a-business/',
    contact: '0114 224 5000 (10am to 4pm, Monday to Friday), businesssheffield@sheffield.gov.uk',
    lastChecked: '2026-11-30',
    reviewBy: '2027-03-31',
  },
  {
    id: 'sy-growth-hub',
    name: 'SY Business Support (Growth Hub)',
    provider: 'South Yorkshire Mayoral Combined Authority',
    kind: 'free help',
    offer: 'A single route into regional business support and grants.',
    eligibility: 'Businesses and people starting one in South Yorkshire.',
    area: 'South Yorkshire',
    note: LGF_NOTE,
    url: 'https://business.southyorkshire-ca.gov.uk/',
    contact: '03330 00 00 39, growthhub@southyorkshire-ca.gov.uk',
    lastChecked: '2026-11-30',
    reviewBy: '2027-03-31',
  },
  {
    id: 'swef',
    name: 'SWEF youth enterprise grants',
    provider: 'South Yorkshire Community Foundation',
    kind: 'grant',
    offer:
      'Up to £500 before you have any income, or up to £2,000 once you are trading (£500 or more a month for 3 months). For equipment, stock and services.',
    eligibility:
      'Aged 18 to 30, living in South Yorkshire, from a low-income household or facing other barriers.',
    area: 'South Yorkshire',
    note: 'May have a deadline at the end of December 2026. Check before applying.',
    url: 'https://www.sycf.org.uk/apply/search-our-grants/swef',
    contact: 'cjohn@sycf.org.uk, 0114 242 4857',
    lastChecked: '2026-11-30',
    reviewBy: '2026-12-31',
  },
  {
    id: 'bipc-sheffield',
    name: 'Business & IP Centre Sheffield',
    provider: 'Sheffield Libraries',
    kind: 'free help',
    offer:
      'Free use of Mintel, IBISWorld, FAME and Grantfinder; one-to-one sessions; and intellectual property, legal and accounting clinics.',
    eligibility: 'Anyone starting or running a business.',
    area: 'Sheffield',
    note: 'Based at Central Library, which is due to be refurbished, so services may move. Check before you visit.',
    url: 'https://www.sheffield.gov.uk/libraries-archives/business-intellectual-property-centre',
    contact: 'bipcsheffield@sheffield.gov.uk',
    lastChecked: '2026-11-30',
    reviewBy: '2027-03-31',
  },
  {
    id: 'sheffield-premises-growth-grant',
    name: 'Premises Growth Grant',
    provider: 'Sheffield City Council',
    kind: 'grant',
    offer: '£2,000 to £5,000, covering up to half the cost of moving into new or bigger premises.',
    eligibility:
      'Trading businesses with turnover under £750,000 taking a lease of at least 12 months. Not for businesses that have not started trading.',
    area: 'Sheffield',
    note: 'The page does not say whether it is open. Check before applying.',
    url: 'https://www.welcometosheffield.co.uk/business/premises-growth-grant-scheme/',
    lastChecked: '2026-11-30',
    reviewBy: '2027-03-31',
  },
  {
    id: 'sheffield-markets',
    name: 'Sheffield Markets trial lets',
    provider: 'Sheffield City Council',
    kind: 'space',
    offer: 'Day lets and trial lets of up to 6 months: a cheap way to test whether people will buy.',
    eligibility: 'Anyone wanting to trade at Moor Market or the outdoor market.',
    area: 'Sheffield',
    url: 'https://www.sheffieldmarkets.com/trade-us',
    lastChecked: '2026-11-30',
    reviewBy: '2027-11-30',
  },
  {
    id: 'university-of-sheffield-emerge',
    name: 'Emerge: Be Enterprising',
    provider: 'University of Sheffield',
    kind: 'free help',
    offer: 'One-to-one support, workshops and a Start-up Studio.',
    eligibility: 'University of Sheffield students, staff and recent graduates.',
    area: 'Sheffield',
    url: 'https://sheffield.ac.uk/entrepreneurship',
    lastChecked: '2026-11-30',
    reviewBy: '2027-11-30',
  },
  {
    id: 'sheffield-hallam-enterprise',
    name: 'Hallam Enterprise',
    provider: 'Sheffield Hallam University',
    kind: 'free help',
    offer: 'Start-up support, and free office or studio space for graduates who have started a business.',
    eligibility:
      'Sheffield Hallam students and graduates (support for up to 5 years; free space within 3 years of graduating).',
    area: 'Sheffield',
    url: 'https://www.shu.ac.uk/careers/enterprise',
    contact: 'enterprise@shu.ac.uk',
    lastChecked: '2026-11-30',
    reviewBy: '2027-11-30',
  },
  {
    id: 'cooper-project',
    name: 'The Cooper Project',
    provider: 'Sheffield Technology Parks',
    kind: 'space',
    offer: 'A free 6-month residency with £1,000 of credit. No equity taken.',
    eligibility: 'Tech start-ups that have not made money yet, able to be on site 2 days a week.',
    area: 'Sheffield',
    note: 'Check the dates of the next intake.',
    url: 'https://shefftechparks.com/the-cooper-project',
    lastChecked: '2026-11-30',
    reviewBy: '2027-06-30',
  },
  {
    id: 'launchpad-rotherham',
    name: 'Launchpad Rotherham',
    provider: 'Invest Rotherham',
    kind: 'free help',
    offer: 'One-to-one coaching, workshops, legal clinics and digital accounting sessions.',
    eligibility: 'Rotherham residents and new or small businesses.',
    area: 'Rotherham',
    note: LGF_NOTE,
    url: 'https://www.investrotherham.com/business/start-up/starting-a-business/',
    lastChecked: '2026-11-30',
    reviewBy: '2027-03-31',
  },
  {
    id: 'launchpad-doncaster',
    name: 'Launchpad Doncaster',
    provider: 'Business Doncaster',
    kind: 'free help',
    offer: 'Support for people thinking about self-employment and early-stage businesses.',
    eligibility: 'People and businesses in Doncaster with under 10 staff and up to £1 million turnover.',
    area: 'Doncaster',
    note: LGF_NOTE,
    url: 'https://www.businessdoncaster.co.uk/business-support/business-start-up/',
    contact: '01302 735555 (option 3), launchpad@doncaster.gov.uk',
    lastChecked: '2026-11-30',
    reviewBy: '2027-03-31',
  },
  {
    id: 'doncaster-productivity-grant',
    name: 'Local Growth Fund Productivity Grant',
    provider: 'Business Doncaster',
    kind: 'grant',
    offer: '£2,500 to £12,499, covering half the cost of a project that makes your business more productive.',
    eligibility: 'Existing businesses in Doncaster.',
    area: 'Doncaster',
    note: LGF_NOTE,
    url: 'https://www.businessdoncaster.co.uk/business-support/funding-and-grants/local-growth-fund-productivity-grant',
    lastChecked: '2026-11-30',
    reviewBy: '2027-03-31',
  },
  {
    id: 'enterprising-barnsley-launchpad',
    name: 'Enterprising Barnsley Launchpad',
    provider: 'Barnsley Council',
    kind: 'free help',
    offer: 'A dedicated adviser and a series of workshops.',
    eligibility: 'Barnsley residents, or businesses paying rates in Barnsley, with up to 10 full-time staff.',
    area: 'Barnsley',
    note: LGF_NOTE,
    url: 'https://enterprisingbarnsley.co.uk/programmes/launchpad',
    contact: 'investment@barnsley.gov.uk',
    lastChecked: '2026-11-30',
    reviewBy: '2027-03-31',
  },
  {
    id: 'barnsley-markets',
    name: 'Barnsley Markets new traders',
    provider: 'Barnsley Council',
    kind: 'space',
    offer: '25% off for new regular traders in 2026/27, or a 4-week trial at £10 a week.',
    eligibility: 'New traders at Barnsley markets.',
    area: 'Barnsley',
    url: 'https://www.barnsley.gov.uk/services/markets/trade-at-our-local-markets/',
    lastChecked: '2026-11-30',
    reviewBy: '2027-03-31',
  },
]
