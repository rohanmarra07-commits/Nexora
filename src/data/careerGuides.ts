import { CareerGuide } from '../types/nexora';

export const CAREER_GUIDES: CareerGuide[] = [
  {
    id: 'quant-investment-banking',
    slug: 'quantitative-finance-investment-banking',
    title: 'Investment Banking, Equity Research & Asset Management',
    domain: 'Finance & Markets',
    subtitle: 'Analyze businesses, value capital allocation, and advise institutional investments.',
    summary:
      'Equity researchers, investment analysts, and portfolio associates evaluate corporate balance sheets, forecast cash flows, and connect capital to productive businesses. Success demands strong accounting fluency, macro awareness, and disciplined risk thinking.',
    entryRoles: ['Equity Research Analyst', 'Investment Banking Analyst', 'Wealth Management Associate', 'Risk Analyst'],
    compensationRangeInr: '₹7 LPA – ₹24 LPA (Entry) · ₹30 LPA+ (Mid-Career)',
    coreSkills: [
      'Financial Statement Analysis (P&L, Balance Sheet, Cash Flow)',
      'Valuation Multiples (P/E, EV/EBITDA, DCF)',
      'Excel / Spreadsheet Modeling & Tabular Precision',
      'Macroeconomic & Sector Cycle Interpretation',
      'Clear Written Investment Memos',
    ],
    recommendedNexoraModules: [
      'Stock Market & Investment Academy',
      'Paper Trading Simulator (with Trading Journal)',
      'Macro & Geopolitics Intelligence',
    ],
    ninetyDayRoadmap: [
      {
        phase: 'Days 1–30: Core Foundations',
        focus: 'Accounting & Valuation Basics',
        actions: [
          'Complete all Stock Market Academy lessons and score 90%+ on Fundamental Analysis.',
          'Compare P/E, ROE, and debt profiles across 5 sectors in the Fundamentals Explorer.',
          'Read 2 quarterly earnings summaries from major listed companies.',
        ],
      },
      {
        phase: 'Days 31–60: Applied Simulation',
        focus: 'Thesis Building & Risk Discipline',
        actions: [
          'Manage a simulated ₹10,00,000 portfolio in NEXORA Paper Trading with mandatory Stop-Loss limits.',
          'Write at least 8 structured entries in the Trading Journal explaining entry thesis and risks.',
          'Stress-test portfolio drawdown under Flash Crash and Rate Cut scenarios.',
        ],
      },
      {
        phase: 'Days 61–90: Portfolio & Pitching',
        focus: 'Publish Equity Research Memos',
        actions: [
          'Write two 2-page equity research notes (Bull Case, Bear Case, Key Risks).',
          'Prepare STAR behavioral stories demonstrating analytical rigor.',
          'Reach out to 10 alumni or junior analysts for informational career chats.',
        ],
      },
    ],
    interviewTips: [
      'Walk interviewers cleanly through how a ₹100 depreciation expense affects the three financial statements.',
      'Always discuss downside risks before upside targets when pitching a stock.',
      'Keep up with current RBI/Fed rate commentary via NEXORA Macro Briefs.',
    ],
    dayInTheLife:
      'Morning macro news scan, updating valuation models after earnings releases, drafting sector comparison memos, and joining management calls.',
  },
  {
    id: 'fintech-ai-engineering',
    slug: 'fintech-fullstack-ai-engineering',
    title: 'FinTech Full-Stack & AI Product Engineering',
    domain: 'Technology & AI',
    subtitle: 'Build financial software, payment rails, analytics terminals, and AI-powered tools.',
    summary:
      'Modern finance runs on clean, reliable software. FinTech and AI product engineers design secure web platforms, real-time data pipelines, automated risk checks, and intuitive user interfaces that millions trust with their decisions.',
    entryRoles: ['Software Engineer (FinTech)', 'Full-Stack Product Developer', 'AI Application Engineer', 'Data & Analytics Engineer'],
    compensationRangeInr: '₹8 LPA – ₹28 LPA (Entry) · ₹35 LPA+ (Senior)',
    coreSkills: [
      'TypeScript, React, Node.js & REST API Design',
      'Database Modeling & Data Integrity',
      'AI SDK Integration & Structured Prompting',
      'Authentication, Encryption & Input Validation',
      'UI/UX Clarity & Testing Discipline',
    ],
    recommendedNexoraModules: [
      'Technology & Digital Creation Lab',
      'Financial Literacy Academy',
      'Paper Trading Simulator',
    ],
    ninetyDayRoadmap: [
      {
        phase: 'Days 1–30: Core Stack',
        focus: 'Web Fundamentals & TypeScript',
        actions: [
          'Complete the Tech & Digital Creation Lab track and MVP checklist.',
          'Build a responsive financial calculator or expense ledger using React and TypeScript.',
          'Write automated unit tests for all financial calculation logic.',
        ],
      },
      {
        phase: 'Days 31–60: Ship Real Products',
        focus: 'Full-Stack + AI Workflows',
        actions: [
          'Add authentication and persistent server storage to your project.',
          'Integrate structured AI summaries or automation workflows.',
          'Publish your working build in the NEXORA Tech Portfolio Showcase.',
        ],
      },
      {
        phase: 'Days 61–90: Production Readiness',
        focus: 'Performance, Security & Demos',
        actions: [
          'Audit input validation, error states, and mobile responsiveness.',
          'Record a 90-second product walkthrough video for recruiters.',
          'Contribute to open-source tools or apply to FinTech product internships.',
        ],
      },
    ],
    interviewTips: [
      'Be ready to explain why floating-point arithmetic needs careful rounding in financial totals.',
      'Demo a deployed project you built end-to-end rather than showing unfinished tutorials.',
      'Articulate trade-offs between speed, security, and maintainability.',
    ],
    dayInTheLife:
      'Designing API endpoints, shipping React interfaces, reviewing pull requests, writing automated tests, and collaborating with product designers.',
  },
  {
    id: 'startup-founder-pm',
    slug: 'startup-founder-product-management',
    title: 'Startup Founder, Venture Builder & Product Management',
    domain: 'Entrepreneurship & Product',
    subtitle: 'Identify painful customer problems, validate MVPs, and scale profitable ventures.',
    summary:
      'Founders and Product Managers sit at the intersection of customer psychology, technology, and unit economics. Whether launching your own company or leading product strategy inside a high-growth startup, your job is turning ambiguity into measurable user value.',
    entryRoles: ['Associate Product Manager (APM)', 'Founder’s Office Associate', 'Growth & Revenue Analyst', 'Venture Fellow'],
    compensationRangeInr: '₹8 LPA – ₹22 LPA (APM/Founder’s Office) · Equity Upside',
    coreSkills: [
      'Customer Discovery & Problem Framing',
      'Unit Economics (CAC, LTV, Gross Margin, Break-Even)',
      'Pricing Psychology & Go-To-Market Experiments',
      'Wireframing & MVP Prioritization',
      'Cross-Functional Leadership & Negotiation',
    ],
    recommendedNexoraModules: [
      'Entrepreneurship & Business Building Academy',
      'Real-World Skills Academy',
      'Technology & Digital Creation Lab',
    ],
    ninetyDayRoadmap: [
      {
        phase: 'Days 1–30: Discovery & Economics',
        focus: 'Validate Before Building',
        actions: [
          'Run 10 structured customer problem interviews without pitching a solution.',
          'Model pricing, COGS, and break-even volume in NEXORA Unit Economics Simulator.',
          'Score 3 startup concepts with the Business Idea Evaluator.',
        ],
      },
      {
        phase: 'Days 31–60: MVP Launch',
        focus: 'First 10 Users or Customers',
        actions: [
          'Launch a minimum viable landing page or no-code prototype within 7 days.',
          'Test two pricing or positioning angles and measure conversion.',
          'Document learnings and iterate based on real user friction.',
        ],
      },
      {
        phase: 'Days 61–90: Product Case Portfolio',
        focus: 'Showcase Execution',
        actions: [
          'Publish a 1-page Product Tear-Down + Growth Proposal for a real app you use.',
          'Practice Behavioral STAR stories in Real-World Skills.',
          'Apply to APM cohorts and Founder’s Office roles with your shipped MVP.',
        ],
      },
    ],
    interviewTips: [
      'Frame product answers around User Segment -> Core Pain -> Metric -> Trade-offs.',
      'Know your unit economics cold: gross margin, payback period, and churn impact.',
      'Show bias for scrappy real-world validation over theoretical slide decks.',
    ],
    dayInTheLife:
      'Reviewing retention funnels, interviewing users, writing crisp product specs, coordinating with engineers, and testing growth experiments.',
  },
  {
    id: 'corporate-finance-ca',
    slug: 'corporate-finance-chartered-accountancy-tax',
    title: 'Corporate Finance, Chartered Accountancy & Tax Advisory',
    domain: 'Finance & Markets',
    subtitle: 'Steward corporate cashflow, tax compliance, audit integrity, and capital budgeting.',
    summary:
      'Every profitable organization depends on sharp finance controllers, Chartered Accountants (CA), and FP&A leaders to optimize tax structure, safeguard liquidity, evaluate capital projects, and ensure regulatory trust.',
    entryRoles: ['Financial Planning & Analysis (FP&A) Analyst', 'Tax & Audit Associate', 'Corporate Treasury Analyst', 'CA Articleship / Trainee'],
    compensationRangeInr: '₹6 LPA – ₹18 LPA (Post-Qualification / FP&A) · ₹25 LPA+ (Controllers)',
    coreSkills: [
      'Taxation Rules, GST & Compliance Frameworks',
      'Budgeting, Variance Analysis & Cashflow Forecasting',
      'Working Capital & Debt Management',
      'Internal Controls & Financial Auditing',
      'Stakeholder Communication',
    ],
    recommendedNexoraModules: [
      'Financial Literacy Academy (Taxes, Budgeting & Debt)',
      'Entrepreneurship Academy (Costing & Margins)',
      'Real-World Skills Academy',
    ],
    ninetyDayRoadmap: [
      {
        phase: 'Days 1–30: Cashflow & Tax Mastery',
        focus: 'Personal & Business Accounting Mechanics',
        actions: [
          'Complete Taxes, Passive Income, and Credit/Debt modules in Financial Literacy.',
          'Build a 12-month cashflow budget comparing fixed vs. variable expenses.',
          'Learn how marginal tax slabs and capital gains holding periods work.',
        ],
      },
      {
        phase: 'Days 31–60: FP&A Modeling',
        focus: 'Break-Even & Working Capital',
        actions: [
          'Simulate multiple business cost structures in the Entrepreneurship Lab.',
          'Practice analyzing how inventory delays or receivables affect cash runway.',
          'Study two annual reports focusing on Notes to Accounts and Cashflow Statements.',
        ],
      },
      {
        phase: 'Days 61–90: Certification & Advisory Prep',
        focus: 'Credentials & Case Readiness',
        actions: [
          'Map long-term credential path (CA, CMA, ACCA, or MBA Finance).',
          'Practice explaining complex tax or margin impacts in plain language.',
          'Target corporate finance internships or articleship placements.',
        ],
      },
    ],
    interviewTips: [
      'Emphasize why cashflow timing matters even when a company reports accounting profit.',
      'Highlight precision, integrity, and clear communication with non-finance teams.',
    ],
    dayInTheLife:
      'Analyzing monthly budget vs. actual variances, reviewing vendor contracts, forecasting quarterly cash reserves, and preparing compliance filings.',
  },
  {
    id: 'macro-policy-research',
    slug: 'macroeconomics-public-policy-financial-journalism',
    title: 'Macroeconomic Research, Public Policy & Financial Journalism',
    domain: 'Economics & Policy',
    subtitle: 'Connect central bank policy, global trade, geopolitics, and data storytelling.',
    summary:
      'Macro analysts, policy researchers, and financial journalists translate complex global forces—interest rate cycles, energy transitions, trade tariffs, and demographics—into clear, evidence-backed briefings for decision-makers and citizens.',
    entryRoles: ['Economic Research Associate', 'Public Policy Analyst', 'Financial & Business Journalist', 'ESG / Market Intelligence Analyst'],
    compensationRangeInr: '₹6 LPA – ₹16 LPA (Entry) · ₹22 LPA+ (Senior Research)',
    coreSkills: [
      'Macro Indicators (CPI, GDP, Repo Rate, FX, Trade Balance)',
      'Separating Verified Data from Speculation',
      'Geopolitical & Supply-Chain Systems Thinking',
      'Structured Executive Writing & Data Visualization',
      'Primary Source Verification (RBI, IMF, World Bank, IEA)',
    ],
    recommendedNexoraModules: [
      'Current Affairs, Economics & Geopolitics',
      'Stock Market & Investment Academy',
      'Real-World Skills Academy',
    ],
    ninetyDayRoadmap: [
      {
        phase: 'Days 1–30: Macro Foundations',
        focus: 'Understand Policy Levers',
        actions: [
          'Read all Current Affairs & Geopolitics briefs and study the 6-part breakdown framework.',
          'Track CPI inflation, crude oil, and central bank policy announcements weekly.',
          'Practice separating verified facts from opinions on 5 major news events.',
        ],
      },
      {
        phase: 'Days 31–60: Original Briefings',
        focus: 'Write Evidence-Backed Analysis',
        actions: [
          'Publish 4 concise 600-word macro briefs linking a global event to local industries.',
          'Cite primary sources (RBI Bulletins, WTO, IEA, UNCTAD) accurately.',
          'Use NEXORA charts to illustrate how sector valuations react to rate shifts.',
        ],
      },
      {
        phase: 'Days 61–90: Publishing & Outreach',
        focus: 'Build a Writing Portfolio',
        actions: [
          'Compile your best 4 briefs into a clean digital reading portfolio.',
          'Apply to economic think tanks, ratings agencies, and business media fellowships.',
        ],
      },
    ],
    interviewTips: [
      'Never present a single economic forecast as certainty—outline base, upside, and risk scenarios.',
      'Explain transmission mechanisms clearly (e.g., how shipping delays raise consumer inflation).',
    ],
    dayInTheLife:
      'Reading central bank releases, analyzing trade datasets, interviewing industry operators, and writing structured policy or market intelligence briefs.',
  },
  {
    id: 'digital-freelance-saas',
    slug: 'high-income-freelancing-uiux-solopreneurship',
    title: 'High-Income Freelancing, UI/UX & Micro-SaaS Solopreneurship',
    domain: 'Technology & AI',
    subtitle: 'Monetize design, coding, or automation skills independently with global clients.',
    summary:
      'Digital solopreneurs combine sharp execution skills (UI/UX design, web engineering, no-code automation, growth copywriting) with disciplined personal finance, client negotiation, and tax planning to build location-independent income.',
    entryRoles: ['Freelance Product Designer / Developer', 'Automation Consultant', 'Micro-SaaS Founder', 'Growth & Conversion Specialist'],
    compensationRangeInr: '₹50,000 – ₹3,00,000+/month (Skill & Retainer Driven)',
    coreSkills: [
      'High-Value Digital Skill (UI/UX, Web Dev, AI Automation)',
      'Value-Based Pricing & Scope Negotiation',
      'Client Contracts, Milestone Deposits & Invoicing',
      'Personal Emergency Buffer & Tax Reserve Discipline',
      'Portfolio Case Studies Focused on Client ROI',
    ],
    recommendedNexoraModules: [
      'Real-World Skills Academy (Negotiation & Client Management)',
      'Technology & Digital Creation Lab',
      'Financial Literacy Academy (Emergency Fund & Taxes)',
    ],
    ninetyDayRoadmap: [
      {
        phase: 'Days 1–30: Offer & Portfolio',
        focus: 'Define One Clear Outcome',
        actions: [
          'Build 2 polished portfolio case studies in the NEXORA Tech Creation Lab.',
          'Complete Negotiation & Scope Creep scenarios in Real-World Skills.',
          'Set up a 6-month personal emergency buffer target because freelance income varies.',
        ],
      },
      {
        phase: 'Days 31–60: First Paying Clients',
        focus: 'Outreach & Professional Delivery',
        actions: [
          'Send 20 tailored teardown Looms or audits to local businesses or startups.',
          'Use milestone contracts (40% deposit upfront, 60% on delivery).',
          'Quantify client results (conversion lift, hours saved) for your Resume & Portfolio.',
        ],
      },
      {
        phase: 'Days 61–90: Retainers & Productization',
        focus: 'Predictable Recurring Income',
        actions: [
          'Convert one-off projects into monthly optimization or automation retainers.',
          'Set aside 20%–25% of every invoice into a dedicated tax & investing account.',
        ],
      },
    ],
    interviewTips: [
      'Lead client discovery calls by diagnosing their revenue or time bottleneck before quoting a price.',
      'Defend rates by adjusting scope phases rather than discounting arbitrarily.',
    ],
    dayInTheLife:
      'Executing deep creative or engineering sprints, leading client milestone check-ins, sending clean proposals, and reinvesting profits into index funds.',
  },
];
