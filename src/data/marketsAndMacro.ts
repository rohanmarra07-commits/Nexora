import { CommunityPoll, FeedbackItem, MacroArticle, StockSymbol, TechPortfolioProject } from '../types/nexora';

export const SIMULATED_STOCKS: StockSymbol[] = [
  {
    symbol: 'TCS-SIM',
    name: 'Tata Consultancy Services (Sim)',
    sector: 'IT Services',
    exchange: 'NSE-SIM',
    basePrice: 3945.5,
    marketCapCr: 1428000,
    peRatio: 29.8,
    roePercent: 51.4,
    dividendYieldPercent: 1.45,
    description: 'Global enterprise IT consulting, cloud migration, and AI modernization leader.',
    beta: 0.82,
  },
  {
    symbol: 'RELIANCE-SIM',
    name: 'Reliance Industries (Sim)',
    sector: 'Energy & Telecom',
    exchange: 'NSE-SIM',
    basePrice: 2890.0,
    marketCapCr: 1954000,
    peRatio: 27.1,
    roePercent: 9.8,
    dividendYieldPercent: 0.35,
    description: 'Diversified conglomerate spanning refining, retail networks, and nationwide 5G telecom.',
    beta: 1.05,
  },
  {
    symbol: 'HDFCBANK-SIM',
    name: 'HDFC Bank Ltd (Sim)',
    sector: 'Banking & Finance',
    exchange: 'NSE-SIM',
    basePrice: 1712.25,
    marketCapCr: 1304000,
    peRatio: 18.6,
    roePercent: 16.2,
    dividendYieldPercent: 1.15,
    description: 'Largest private sector retail and corporate bank with high CASA deposit base.',
    beta: 0.94,
  },
  {
    symbol: 'INFY-SIM',
    name: 'Infosys Limited (Sim)',
    sector: 'IT Services',
    exchange: 'NSE-SIM',
    basePrice: 1848.8,
    marketCapCr: 767000,
    peRatio: 27.4,
    roePercent: 31.8,
    dividendYieldPercent: 2.1,
    description: 'Digital engineering and enterprise AI services exporter serving North America & Europe.',
    beta: 0.91,
  },
  {
    symbol: 'TATAMOTORS-SIM',
    name: 'Tata Motors Ltd (Sim)',
    sector: 'Automotive & EV',
    exchange: 'NSE-SIM',
    basePrice: 912.4,
    marketCapCr: 335000,
    peRatio: 11.4,
    roePercent: 24.5,
    dividendYieldPercent: 0.65,
    description: 'Passenger EV market pioneer and commercial vehicle & luxury automotive manufacturer.',
    beta: 1.38,
  },
  {
    symbol: 'SUNPHARMA-SIM',
    name: 'Sun Pharmaceutical (Sim)',
    sector: 'Healthcare',
    exchange: 'NSE-SIM',
    basePrice: 1785.0,
    marketCapCr: 428000,
    peRatio: 38.2,
    roePercent: 16.9,
    dividendYieldPercent: 0.78,
    description: 'Specialty pharmaceuticals and global generics producer with resilient defensive demand.',
    beta: 0.68,
  },
  {
    symbol: 'NVDA-SIM',
    name: 'NVIDIA Corp (Sim)',
    sector: 'Semiconductors & AI',
    exchange: 'NASDAQ-SIM',
    basePrice: 11850.0,
    marketCapCr: 28500000,
    peRatio: 48.5,
    roePercent: 86.2,
    dividendYieldPercent: 0.03,
    description: 'Accelerated computing GPUs and data-center AI infrastructure leader (INR-equivalent sim quote).',
    beta: 1.72,
  },
  {
    symbol: 'NIFTY50-ETF',
    name: 'Nifty 50 Index ETF (Sim)',
    sector: 'Broad Market Index',
    exchange: 'NSE-SIM',
    basePrice: 258.4,
    marketCapCr: 82000,
    peRatio: 22.8,
    roePercent: 15.6,
    dividendYieldPercent: 1.25,
    description: 'Low-cost passive index fund tracking India’s top 50 large-cap listed companies.',
    beta: 1.0,
  },
];

export const MACRO_INDICATORS = [
  { label: 'RBI Policy Repo Rate', value: '6.50%', note: 'Monetary Stance · Neutral', trend: 'steady' as const },
  { label: 'India CPI Inflation', value: '4.85%', note: 'YoY Consumer Basket', trend: 'down' as const },
  { label: 'US Fed Funds Target', value: '4.50–4.75%', note: 'FOMC Benchmark', trend: 'down' as const },
  { label: 'Brent Crude Oil', value: '$73.40/bbl', note: 'Global Energy Benchmark', trend: 'steady' as const },
  { label: 'USD / INR Reference', value: '₹84.42', note: 'FX Reserve Cushion $680B+', trend: 'up' as const },
];

export const SEED_MACRO_ARTICLES: MacroArticle[] = [
  {
    id: 'macro-central-banks-rates',
    title: 'Central Bank Rate Calibration & Emerging Market Capital Flows',
    category: 'Monetary Policy',
    publishedAt: '2026-12-02',
    sourceName: 'Reserve Bank of India Bulletin',
    sourceUrl: 'https://www.rbi.org.in/',
    readTimeMinutes: 6,
    whatHappened:
      'Major central banks shifted from synchronized tightening toward gradual, data-dependent rate normalization as core goods inflation cooled while services inflation remained sticky.',
    whyItHappened:
      'Higher borrowing costs over the past two years slowed credit growth and speculative demand, allowing supply chains to heal, though wage growth and housing costs still keep policymakers cautious.',
    affectedRegionsAndSectors:
      'Rate-sensitive sectors including banking, housing, NBFCs, capital-intensive infrastructure, and high-growth technology across India, the US, and Europe.',
    economicConsequences:
      'Lower benchmark yields gradually reduce corporate refinancing costs and home-loan EMIs, while narrower US-India interest differentials influence foreign portfolio investment (FPI) flows and currency stability.',
    marketAndBusinessImpact:
      'Businesses with strong balance sheets and lower debt benefit first from cheaper expansion capital. Bond prices tend to rise when yields fall, while bank net interest margins adjust with a 1–2 quarter lag.',
    learnerTakeaway:
      'Understand how interest rates act as gravity for all asset prices: when borrowing becomes cheaper, long-duration assets and productive capital expenditure generally gain breathing room—yet personal emergency funds should still avoid chasing yield blindly.',
    verifiedFacts: [
      'Central bank policy decisions rely on multi-month CPI inflation prints and GDP growth trajectories.',
      'Higher interest rates raise EMI costs for floating-rate borrowers and increase hurdle rates for startups raising venture capital.',
    ],
    expertPerspectives: [
      'Fixed-income strategists emphasize maintaining balanced duration rather than betting everything on rapid rate cuts.',
      'Emerging market economists highlight domestic retail SIP inflows as a stabilizing counterweight to foreign capital volatility.',
    ],
    possibleScenarios: [
      'Scenario A (Soft Landing): Inflation drifts near target allowing measured cuts and steady corporate earnings growth.',
      'Scenario B (Sticky Inflation Pause): Energy or food shocks force central banks to hold rates higher for longer, compressing high-P/E valuations.',
    ],
  },
  {
    id: 'macro-supply-chains-india',
    title: 'Semiconductor & Electronics Supply Chain Diversification Across Asia',
    category: 'Global Trade',
    publishedAt: '2026-11-28',
    sourceName: 'World Trade Organization & Ministry Briefs',
    sourceUrl: 'https://www.wto.org/',
    readTimeMinutes: 7,
    whatHappened:
      'Global hardware manufacturers expanded assembly, packaging, and component ecosystems across India, Vietnam, and Mexico under "China+1" resilience strategies.',
    whyItHappened:
      'Geopolitical tariff friction, pandemic-era single-point bottlenecks, and production-linked government incentives made geographic diversification a boardroom priority.',
    affectedRegionsAndSectors:
      'Semiconductor OSAT facilities, consumer electronics manufacturing, industrial robotics, port logistics, and specialty chemicals in South & Southeast Asia.',
    economicConsequences:
      'Rising manufacturing exports create skilled engineering jobs, lift domestic supplier networks, and gradually strengthen current-account balances—though initial component imports keep trade deficits elevated during buildout.',
    marketAndBusinessImpact:
      'Electronic Manufacturing Services (EMS) firms, industrial automation startups, and B2B logistics software providers see multi-year order books, while companies overly reliant on single-country import subsidies face margin pressure.',
    learnerTakeaway:
      'Supply chain shifts create second-order opportunities for young builders: beyond giant factories, local businesses need B2B compliance software, quality-testing labs, and technical talent.',
    verifiedFacts: [
      'Tariff changes and export controls directly alter where multinational firms locate capital expenditure.',
      'Manufacturing transitions require multi-year infrastructure, power reliability, and port turnaround improvements.',
    ],
    expertPerspectives: [
      'Trade analysts note that value-added component localization matters more than final screw-driver assembly alone.',
    ],
    possibleScenarios: [
      'Scenario A: Deepened regional component clusters boost long-term export competitiveness.',
      'Scenario B: Rising global trade protectionism slows overall cross-border hardware demand despite factory relocation.',
    ],
  },
  {
    id: 'macro-energy-transition-grid',
    title: 'AI Data Center Power Demand Meets Renewable Grid Bottlenecks',
    category: 'Energy Markets',
    publishedAt: '2026-11-21',
    sourceName: 'International Energy Agency (IEA)',
    sourceUrl: 'https://www.iea.org/',
    readTimeMinutes: 6,
    whatHappened:
      'Hyperscale AI computing clusters drove sharp upward revisions in electricity demand forecasts, prompting tech giants to sign multi-decade clean power and grid-storage agreements.',
    whyItHappened:
      'Training and serving large AI models consumes vastly more continuous baseload power than traditional web servers, outpacing legacy transmission grid upgrades.',
    affectedRegionsAndSectors:
      'Utilities, solar + battery storage developers, copper mining, electrical transformer manufacturers, and cloud computing providers globally.',
    economicConsequences:
      'Grid modernization requires massive capital investment, supporting industrial metals demand while raising questions about residential electricity affordability if grid capacity lags.',
    marketAndBusinessImpact:
      'Legacy energy companies, power equipment suppliers, and energy-efficiency SaaS startups see renewed strategic relevance alongside semiconductor designers.',
    learnerTakeaway:
      'Every digital revolution rests on physical bottlenecks—code runs on silicon, and silicon runs on electricity, copper, and cooling infrastructure.',
    verifiedFacts: [
      'Data centers require uninterrupted 24/7 power, making battery storage and grid transmission critical companions to solar/wind.',
    ],
    expertPerspectives: [
      'Energy economists caution that permitting delays for high-voltage transmission lines remain the primary bottleneck.',
    ],
    possibleScenarios: [
      'Scenario A: Rapid storage cost declines and software efficiency gains balance AI power loads.',
      'Scenario B: Regional grid constraints delay data-center rollouts and elevate industrial power tariffs.',
    ],
  },
  {
    id: 'macro-geopolitics-shipping',
    title: 'Maritime Chokepoints, Freight Rates & Inflation Pass-Through',
    category: 'Geopolitics',
    publishedAt: '2026-11-15',
    sourceName: 'UNCTAD Maritime Review',
    sourceUrl: 'https://unctad.org/',
    readTimeMinutes: 5,
    whatHappened:
      'Periodic security disruptions along critical maritime corridors forced container vessels onto longer transoceanic reroutes, adding 10–14 days to Asia–Europe transit times.',
    whyItHappened:
      'Regional geopolitical tensions near narrow sea lanes raise marine insurance premiums and compel shipping alliances to prioritize crew and cargo safety via longer routes.',
    affectedRegionsAndSectors:
      'European retailers, Asian exporters, container shipping lines, marine insurers, and oil/LNG tankers.',
    economicConsequences:
      'Longer voyages absorb global container capacity, spiking spot freight rates and introducing working-capital delays for manufacturers awaiting imported parts.',
    marketAndBusinessImpact:
      'Small exporters with thin margins face freight-cost squeezes, while shipping operators temporarily see higher spot rates until new vessel supply arrives.',
    learnerTakeaway:
      'Geopolitics is not abstract news—maritime freight costs directly show up weeks later in retail electronics, clothing, and commodity prices.',
    verifiedFacts: [
      'Over 80% of global merchandise trade volume moves by sea.',
      'Container rerouting increases fuel burn and ties up vessel capacity.',
    ],
    expertPerspectives: [
      'Logistics leaders recommend buffer inventory planning for seasonal retail businesses rather than pure just-in-time fragility.',
    ],
    possibleScenarios: [
      'Scenario A: Security stabilization restores direct corridors and normalizes freight pricing.',
      'Scenario B: Prolonged disruption accelerates near-shoring of regional manufacturing.',
    ],
  },
];

export const SEED_TECH_PROJECTS: TechPortfolioProject[] = [
  {
    id: 'proj-seed-1',
    userId: 'seed-user-1',
    authorName: 'Aarav Mehta',
    title: 'CampusSplit — Student Group Expense & UPI Ledger',
    track: 'Website Development',
    description: 'Clean web app helping hostel students split mess, travel, and textbook expenses with zero spreadsheet headaches.',
    stack: ['React', 'TypeScript', 'Tailwind CSS'],
    liveOrRepoUrl: 'https://github.com/example/campussplit',
    milestonesCompleted: 4,
    totalMilestones: 4,
    createdAt: '2026-11-18T10:00:00.000Z',
  },
  {
    id: 'proj-seed-2',
    userId: 'seed-user-2',
    authorName: 'Diya Nair',
    title: 'InvoiceFlow — Automated Freelance Proposal & Billing Kit',
    track: 'Automation & No-Code',
    description: 'Automates client onboarding forms into milestone invoices and payment reminders for student designers.',
    stack: ['Next.js', 'Webhooks', 'PDF Engine'],
    liveOrRepoUrl: 'https://github.com/example/invoiceflow',
    milestonesCompleted: 3,
    totalMilestones: 4,
    createdAt: '2026-11-25T14:30:00.000Z',
  },
];

export const SEED_POLLS: CommunityPoll[] = [
  {
    id: 'poll-1',
    question: 'Which practical simulation should NEXORA expand next?',
    category: 'Curriculum & Product',
    options: [
      { id: 'opt-1', label: 'Real Estate & Rent-vs-Buy Cashflow Lab', votes: 42 },
      { id: 'opt-2', label: 'Startup Pitch Deck & Cap-Table Dilution Simulator', votes: 58 },
      { id: 'opt-3', label: 'Tax Filing & Freelance GST Walkthrough', votes: 37 },
    ],
    votedUserIds: [],
  },
  {
    id: 'poll-2',
    question: 'What was your biggest blind spot before joining NEXORA?',
    category: 'Learner Insights',
    options: [
      { id: 'opt-a', label: 'How inflation erodes idle savings', votes: 64 },
      { id: 'opt-b', label: 'Reading company financials & P/E ratios', votes: 49 },
      { id: 'opt-c', label: 'Pricing freelance work or startup products', votes: 53 },
    ],
    votedUserIds: [],
  },
];

export const SEED_FEEDBACK: FeedbackItem[] = [
  {
    id: 'fb-1',
    userId: 'seed-user-1',
    authorName: 'Aarav M.',
    type: 'Suggestion',
    moduleName: 'Paper Trading Simulator',
    rating: 5,
    message: 'Adding the Trading Journal right next to open positions made me stop overtrading during the flash crash scenario.',
    status: 'Planned',
    createdAt: '2026-11-29T09:15:00.000Z',
  },
  {
    id: 'fb-2',
    userId: 'seed-user-2',
    authorName: 'Diya N.',
    type: 'Lesson Request',
    moduleName: 'Financial Literacy Academy',
    rating: 5,
    message: 'Would love a dedicated walkthrough comparing health insurance deductibles and term life vs. endowment policies.',
    status: 'Under Review',
    createdAt: '2026-12-01T16:40:00.000Z',
  },
];
