import { Lesson } from '../types/nexora';

export const SEED_LESSONS: Lesson[] = [
  // MODULE 1: FINANCIAL LITERACY ACADEMY (Beginner, Intermediate, Advanced)
  {
    id: 'fl-money-wealth',
    category: 'financial-literacy',
    title: 'Money, Value & Wealth Creation',
    subtitle: 'Distinguish currency flow from long-term productive wealth.',
    level: 'Beginner',
    durationMinutes: 8,
    xpReward: 100,
    summary:
      'Money is a medium of exchange and a measuring stick for value, whereas wealth consists of assets that generate cash flow or appreciate faster than inflation. High income alone does not build wealth if every rupee earned is immediately spent on depreciating consumption.',
    keyTakeaways: [
      'Income is what enters your bank account monthly; net worth is Assets minus Liabilities.',
      'True wealth buys time, resilience, and freedom of choice rather than status symbols.',
      'Saving without investing loses purchasing power quietly each year to inflation.',
    ],
    realWorldExample:
      'Two earners both make ₹80,000/month. Earner A upgrades lifestyle expenses to ₹78,000/month and finances gadgets on EMI. Earner B caps lifestyle at ₹50,000/month and automates ₹30,000 into diversified index funds. After 7 years, Earner B holds over ₹38 lakh in compounding assets while Earner A remains one paycheck away from stress.',
    practicalExercise:
      'List your last 10 discretionary expenses and classify each as either an energy/skill investment, a necessity, or an impulse purchase.',
    quiz: [
      {
        id: 'q-fl-1a',
        question: 'Which formula accurately defines personal Net Worth?',
        options: [
          'Monthly Salary × 12',
          'Total Assets minus Total Liabilities',
          'Total Cash minus Monthly Rent',
          'Gross Income plus Credit Limit',
        ],
        correctIndex: 1,
        explanation: 'Net worth measures everything you own of financial value minus everything you owe.',
      },
      {
        id: 'q-fl-1b',
        question: 'Why does high salary not automatically guarantee wealth?',
        options: [
          'Banks charge fees on high balances',
          'Lifestyle inflation can consume 100% of rising income',
          'Salary is never taxed',
          'Wealth only comes from inheritance',
        ],
        correctIndex: 1,
        explanation: 'When spending rises as fast as income, net savings stay near zero.',
      },
    ],
  },
  {
    id: 'fl-budgeting-emergency',
    category: 'financial-literacy',
    title: 'Zero-Stress Budgeting & Emergency Funds',
    subtitle: 'Structure monthly cashflow and build a 6-month shock absorber.',
    level: 'Beginner',
    durationMinutes: 10,
    xpReward: 120,
    summary:
      'A budget is not a punishment—it is an intentional allocation plan. Using the 50/30/20 baseline (50% essential needs, 30% flexible wants, 20% savings & investing), you first direct cash toward an accessible 3–6 month emergency fund before taking market risk.',
    keyTakeaways: [
      'Pay yourself first on salary or allowance day before discretionary spending begins.',
      'Keep emergency funds in liquid, low-volatility instruments—not volatile stocks.',
      'Track recurring subscriptions quarterly to stop silent cash leaks.',
    ],
    realWorldExample:
      'During an unexpected laptop failure or medical bill of ₹45,000, a learner with a 4-month emergency buffer pays cash immediately and continues investing uninterrupted, avoiding 36%+ annual credit card rollover interest.',
    practicalExercise:
      'Use the interactive Budget & Emergency Runway Calculator below to test how adjusting Wants by 5% accelerates your 6-month buffer.',
    interactiveWidget: 'budget',
    quiz: [
      {
        id: 'q-fl-2a',
        question: 'Where should an emergency fund ideally be held?',
        options: [
          'High-risk small-cap stocks',
          'Liquid savings or sweep-in high-liquidity deposits',
          'Locked 10-year real estate',
          'Cryptocurrency margin accounts',
        ],
        correctIndex: 1,
        explanation: 'Emergency reserves require instant liquidity and principal stability.',
      },
      {
        id: 'q-fl-2b',
        question: 'In the 50/30/20 framework, what does the 20% bucket prioritize?',
        options: [
          'Dining and travel',
          'Savings, debt reduction, and long-term investments',
          'Utility bills and groceries',
          'Luxury electronics',
        ],
        correctIndex: 1,
        explanation: 'The 20% bucket builds your financial cushion and long-term compounding engine.',
      },
    ],
  },
  {
    id: 'fl-assets-liabilities',
    category: 'financial-literacy',
    title: 'Assets vs. Liabilities & Cashflow Traps',
    subtitle: 'Identify what puts money in your pocket vs. what drains it.',
    level: 'Beginner',
    durationMinutes: 9,
    xpReward: 110,
    summary:
      'An asset generates income or appreciates in productive value over time. A liability creates ongoing cash outflows, interest charges, or rapid depreciation. Understanding this distinction transforms every major purchase decision.',
    keyTakeaways: [
      'A financed car for personal commuting is usually a depreciating liability with fuel, insurance, and EMI outflows.',
      'Skills, cash-flowing businesses, dividend equities, and productive tools act as compounding assets.',
      'Always evaluate Total Cost of Ownership (TCO) before signing any installment plan.',
    ],
    realWorldExample:
      'Buying a ₹1,20,000 flagship phone on a 12-month EMI when earning ₹25,000/month locks future cashflow. Buying a capable ₹30,000 device and deploying ₹90,000 into skill-building software or index funds creates positive future cashflow.',
    practicalExercise:
      'Audit 5 items you own worth over ₹5,000 and tag whether each generated value or required upkeep costs this year.',
    quiz: [
      {
        id: 'q-fl-3a',
        question: 'Which of the following is most clearly an income-generating asset?',
        options: [
          'A depreciating vehicle bought on an 11% auto loan',
          'A diversified equity index fund paying reinvested dividends',
          'An unused gym membership',
          'A credit card balance',
        ],
        correctIndex: 1,
        explanation: 'Productive equities compound and generate returns rather than recurring upkeep.',
      },
    ],
  },
  {
    id: 'fl-compound-inflation',
    category: 'financial-literacy',
    title: 'Compound Interest & Purchasing Power',
    subtitle: 'Why starting 5 years early beats investing twice as much later.',
    level: 'Intermediate',
    durationMinutes: 12,
    xpReward: 150,
    summary:
      'Compounding earns returns not only on your initial principal, but on every rupee of accumulated return. Meanwhile, inflation works in reverse—quietly eroding what ₹1,000 can buy each decade. Real wealth growth is Nominal Return minus Inflation.',
    keyTakeaways: [
      'Rule of 72: Divide 72 by your annual return rate to estimate years required to double money.',
      'Time in the market dominates timing the market because exponential curves steepen in later years.',
      'Always evaluate long-term goals in real (inflation-adjusted) terms.',
    ],
    realWorldExample:
      'Investing ₹5,000/month from age 20 to 30 and stopping (total ₹6 lakh contributed) at 12% grows larger by age 55 than starting at age 30 and contributing ₹5,000/month for 25 straight years (₹15 lakh contributed).',
    practicalExercise:
      'Adjust the Compound Interest & Inflation sliders below to compare Nominal Value vs. Real Purchasing Power over 15–30 years.',
    interactiveWidget: 'compound',
    quiz: [
      {
        id: 'q-fl-4a',
        question: 'Using the Rule of 72, roughly how long does money take to double at 12% annual return?',
        options: ['12 years', '9 years', '6 years', '4 years'],
        correctIndex: 2,
        explanation: '72 ÷ 12 = 6 years to double your principal.',
      },
      {
        id: 'q-fl-4b',
        question: 'If your savings earn 5% while inflation runs at 6%, what happens to purchasing power?',
        options: [
          'It grows by 11%',
          'It shrinks by roughly 1% per year',
          'It stays unchanged',
          'It doubles in 7 years',
        ],
        correctIndex: 1,
        explanation: 'Real return ≈ Nominal return (5%) − Inflation (6%) = −1% purchasing power loss.',
      },
    ],
  },
  {
    id: 'fl-credit-debt',
    category: 'financial-literacy',
    title: 'Credit Cards, Loans & Debt Strategy',
    subtitle: 'Use credit as a tool while avoiding compounding debt spirals.',
    level: 'Intermediate',
    durationMinutes: 11,
    xpReward: 140,
    summary:
      'Credit cards charge 30%–42% APR when balances roll past the due date. Paying only the "minimum due" keeps principal alive for years. Conversely, structured low-interest education or productive business loans can accelerate earning power when cashflow-covered.',
    keyTakeaways: [
      'Always pay 100% of the statement balance before the due date—never just the minimum due.',
      'Keep credit utilization under 30% of your limit to protect your credit score.',
      'Use the Avalanche method (highest APR first) to minimize total interest paid when clearing multiple debts.',
    ],
    realWorldExample:
      'A ₹60,000 credit card balance at 36% APR with only 5% minimum payments can take over 6 years to clear and cost tens of thousands in interest.',
    practicalExercise:
      'Check any active EMI or BNPL offers and calculate the effective annual interest rate including processing fees.',
    quiz: [
      {
        id: 'q-fl-5a',
        question: 'Which debt payoff strategy mathematically minimizes total interest paid?',
        options: [
          'Paying minimums forever',
          'Avalanche method (targeting highest interest rate debt first)',
          'Ignoring small balances',
          'Taking a new high-APR cash advance',
        ],
        correctIndex: 1,
        explanation: 'Eliminating the highest APR debt first stops the fastest-compounding interest leak.',
      },
    ],
  },
  {
    id: 'fl-taxes-income',
    category: 'financial-literacy',
    title: 'Taxes, Passive Income & Financial Independence',
    subtitle: 'Understand tax efficiency, multiple income streams, and FI math.',
    level: 'Advanced',
    durationMinutes: 14,
    xpReward: 180,
    summary:
      'Financial Independence (FI) occurs when your diversified assets cover your annual living expenses sustainably. Reaching FI faster requires growing active skill income, building scalable digital or equity passive streams, and planning tax-efficiently within legal frameworks.',
    keyTakeaways: [
      'Understand marginal vs. effective tax rates—earning into a higher slab only taxes the incremental slice.',
      'Distinguish short-term vs. long-term capital gains incentives that reward patient investing.',
      'The 25x Rule estimates an FI corpus as roughly 25 times annual core expenses (subject to inflation and sequence risk).',
    ],
    realWorldExample:
      'A freelancer earning ₹18 lakh/year who tracks legitimate business expenses, maximizes retirement tax deductions, and shifts idle cash into long-term equity funds legally retains significantly more capital for compounding.',
    practicalExercise:
      'Estimate your annual core living expenses and multiply by 25 to compute an illustrative baseline Financial Independence target.',
    quiz: [
      {
        id: 'q-fl-6a',
        question: 'If you cross into a higher marginal income tax bracket, what gets taxed at the higher rate?',
        options: [
          'Your entire annual income retroactively',
          'Only the portion of income above that bracket threshold',
          'Only bank interest',
          'Nothing changes',
        ],
        correctIndex: 1,
        explanation: 'Progressive tax brackets apply higher rates only to income above each threshold.',
      },
    ],
  },

  // MODULE 2: STOCK MARKET & INVESTMENT ACADEMY
  {
    id: 'sm-exchanges-ipos',
    category: 'stock-market',
    title: 'How Stock Markets & IPOs Operate',
    subtitle: 'Ownership shares, primary vs. secondary markets, and price discovery.',
    level: 'Beginner',
    durationMinutes: 10,
    xpReward: 120,
    summary:
      'A stock represents fractional ownership in a real business. Exchanges (like NSE, BSE, NASDAQ) act as transparent auction marketplaces matching buyers and sellers. Companies first raise growth capital from public investors via an Initial Public Offering (IPO), after which shares trade between investors on the secondary market.',
    keyTakeaways: [
      'Shareholders own a claim on the company’s future cash flows and net assets.',
      'Prices move continuously based on supply and demand—when buyers outbid sellers, price rises.',
      'Market Capitalization = Share Price × Total Outstanding Shares (never judge a stock solely by share price!).',
    ],
    realWorldExample:
      'Company X trades at ₹500 with 10 crore shares (Market Cap = ₹5,000 Cr). Company Y trades at ₹100 with 100 crore shares (Market Cap = ₹10,000 Cr). Company Y is actually twice as large despite a lower per-share price.',
    practicalExercise:
      'Inspect 3 companies in the Stock Explorer below and compare their share price against their Market Capitalization.',
    quiz: [
      {
        id: 'q-sm-1a',
        question: 'Which statement about Market Capitalization is true?',
        options: [
          'A ₹200 stock is always cheaper in valuation than a ₹2,000 stock',
          'Market Cap equals Share Price multiplied by Total Shares Outstanding',
          'Market Cap is fixed on IPO day forever',
          'Market Cap measures daily trading volume',
        ],
        correctIndex: 1,
        explanation: 'Total company valuation depends on both share price and total share count.',
      },
    ],
  },
  {
    id: 'sm-fundamental-technical',
    category: 'stock-market',
    title: 'Fundamental vs. Technical Analysis',
    subtitle: 'Evaluating business quality (P/E, ROE, Debt) alongside price trends.',
    level: 'Intermediate',
    durationMinutes: 13,
    xpReward: 160,
    summary:
      'Fundamental analysis studies a business’s financial health—revenue growth, operating margins, Return on Equity (ROE), debt levels, and Price-to-Earnings (P/E) valuation. Technical analysis studies historical price action, volume, support/resistance, and moving averages to manage entry/exit timing.',
    keyTakeaways: [
      'High ROE with low debt often signals a durable competitive advantage ("moat").',
      'P/E ratio compares price to earnings, but fast-growing firms naturally command higher multiples than stagnant ones.',
      'Volume confirms price breakouts—strong moves on weak volume often fade.',
    ],
    realWorldExample:
      'Before buying a simulated position in TCS-SIM or RELIANCE-SIM, check P/E and ROE for business quality, then inspect the 20-period Moving Average on the Paper Trading chart to avoid chasing parabolic spikes.',
    practicalExercise:
      'Use the Historical Investment Time-Machine below to compare a steady large-cap index vs. a higher-volatility growth sector over 10 years.',
    interactiveWidget: 'backtest',
    quiz: [
      {
        id: 'q-sm-2a',
        question: 'What does Return on Equity (ROE) primarily measure?',
        options: [
          'How efficiently a company generates profit from shareholders’ equity',
          'The daily percentage change in stock price',
          'Total bank loans divided by employees',
          'The exchange listing fee',
        ],
        correctIndex: 0,
        explanation: 'ROE = Net Income ÷ Shareholders’ Equity, indicating capital efficiency.',
      },
    ],
  },
  {
    id: 'sm-etfs-diversification',
    category: 'stock-market',
    title: 'Index Funds, ETFs & Portfolio Diversification',
    subtitle: 'Reducing company-specific risk without sacrificing long-term compounding.',
    level: 'Advanced',
    durationMinutes: 12,
    xpReward: 160,
    summary:
      'Concentrating 100% of capital in one stock exposes you to idiosyncratic shocks (fraud, disruption, management failure). Broad Index Funds and ETFs spread ownership across dozens or hundreds of companies at minimal expense ratios, capturing overall economic growth.',
    keyTakeaways: [
      'Expense ratios compound silently: a 1.5% annual fee difference costs lakhs over 20 years.',
      'True diversification spans uncorrelated sectors and asset classes—not buying 5 stocks in the exact same sector.',
      'Systematic Investment Plans (SIPs) automate rupee-cost averaging across bull and bear cycles.',
    ],
    realWorldExample:
      'A portfolio holding 60% Nifty 50 Index ETF, 20% Global Tech ETF, and 20% Short-Term Debt cushions drawdowns during sector crashes while participating in long-term equity growth.',
    practicalExercise:
      'Simulate a 10-year monthly SIP of ₹5,000 in the Historical Backtester and observe how total invested capital compares to final compounded value.',
    quiz: [
      {
        id: 'q-sm-3a',
        question: 'Why do low-cost index funds outperform most active funds over long horizons?',
        options: [
          'They predict earnings every quarter',
          'Lower fees and broad market exposure avoid high turnover drag',
          'They guarantee zero losses in bear markets',
          'They only hold cash',
        ],
        correctIndex: 1,
        explanation: 'Minimal fees and disciplined market-wide participation preserve compounding.',
      },
    ],
  },

  // MODULE 4: ENTREPRENEURSHIP & BUSINESS BUILDING
  {
    id: 'ent-problems-models',
    category: 'entrepreneurship',
    title: 'Problem Discovery & Profitable Business Models',
    subtitle: 'Move from random ideas to validated customer pain points.',
    level: 'Beginner',
    durationMinutes: 11,
    xpReward: 130,
    summary:
      'Great startups rarely begin with a clever feature—they begin with an acute, frequent customer problem people already spend time or money trying to solve. Selecting the right revenue model (SaaS subscription, marketplace take-rate, productized service, D2C) determines cashflow resilience.',
    keyTakeaways: [
      'Talk to 10 target customers about their current workflow before writing code or buying inventory.',
      'Unit economics matter on Day 1: Customer Lifetime Value (LTV) must comfortably exceed Customer Acquisition Cost (CAC).',
      'Distribution (how you reach buyers) is just as important as product quality.',
    ],
    realWorldExample:
      'Instead of building a generic "study app," a student founder notices local coaching centers waste 6 hours weekly grading attendance sheets manually, and sells a ₹1,500/month automated attendance & parent-SMS tool to 25 centers.',
    practicalExercise:
      'Model a startup idea in the Business Unit Economics Simulator and test how reducing CAC from ₹400 to ₹200 transforms break-even speed.',
    quiz: [
      {
        id: 'q-ent-1a',
        question: 'What is the healthiest baseline relationship between LTV and CAC for a growing startup?',
        options: [
          'LTV is less than CAC',
          'LTV equals 0.5× CAC',
          'LTV is at least 3× CAC',
          'CAC does not matter if users are free',
        ],
        correctIndex: 2,
        explanation: 'An LTV:CAC ratio of 3:1 or higher leaves margin for operations and reinvestment.',
      },
    ],
  },
  {
    id: 'ent-pricing-scaling',
    category: 'entrepreneurship',
    title: 'Pricing Psychology, Sales & Scaling',
    subtitle: 'Price on delivered value rather than cost-plus guesswork.',
    level: 'Intermediate',
    durationMinutes: 12,
    xpReward: 150,
    summary:
      'Underpricing starves customer support and marketing; value-based pricing anchors to the measurable time saved or revenue earned for your customer. Scaling only works after repeatable unit profitability is proven.',
    keyTakeaways: [
      'Doubling price with 30% fewer customers often increases net profit while lowering support load.',
      'Good-Better-Best three-tier pricing guides buyers toward the mid-tier anchor naturally.',
      'Never scale paid ads until organic conversion and retention work reliably.',
    ],
    realWorldExample:
      'A freelance web designer shifts from ₹8,000 per website to a ₹35,000 "Conversion-Focused Local Business Launch Package" including booking setup and local SEO—earning more while serving fewer clients better.',
    practicalExercise:
      'Use the Startup Idea Evaluator to test pricing power and defensibility of a venture concept.',
    quiz: [
      {
        id: 'q-ent-2a',
        question: 'When should a startup aggressively scale paid marketing spend?',
        options: [
          'Before building a working product',
          'After validating retention and positive unit economics',
          'Whenever competitors raise money',
          'When gross margin is negative',
        ],
        correctIndex: 1,
        explanation: 'Scaling negative unit economics only accelerates cash burn.',
      },
    ],
  },

  // MODULE 5: TECHNOLOGY & DIGITAL CREATION LAB
  {
    id: 'tech-fullstack-ai',
    category: 'tech-lab',
    title: 'Shipping Digital Products: Web, AI & No-Code',
    subtitle: 'Turn technical skills into live portfolio assets and SaaS revenue.',
    level: 'Beginner',
    durationMinutes: 12,
    xpReward: 140,
    summary:
      'Modern builders combine foundational web engineering (HTML/CSS/TypeScript/React), AI APIs, and workflow automation to ship usable tools in days rather than months. Employers and clients value deployed, working products over theoretical certificates.',
    keyTakeaways: [
      'Start with a narrow, working MVP that solves one job reliably end-to-end.',
      'Combine UI/UX clarity with clean data architecture so users trust your product immediately.',
      'Document every shipped build with problem, architecture, live demo, and measurable outcome.',
    ],
    realWorldExample:
      'A 17-year-old developer builds an automated invoice & GST-ready tracker for neighborhood freelancers using React + serverless workflows, acquires 12 paying beta users, and uses the project to land a paid product engineering internship.',
    practicalExercise:
      'Launch a project inside the Digital Creation Lab below, check off its build milestones, and publish it to your NEXORA Portfolio.',
    quiz: [
      {
        id: 'q-tech-1a',
        question: 'What makes a technical portfolio project stand out most to clients or recruiters?',
        options: [
          'A private folder with unfinished tutorial clones',
          'A deployed, working tool solving a real problem with clear documentation',
          '50 unused libraries installed',
          'Hiding the user interface',
        ],
        correctIndex: 1,
        explanation: 'Shipped, functional products demonstrate execution, taste, and problem-solving.',
      },
    ],
  },

  // MODULE 7: REAL-WORLD SKILLS ACADEMY
  {
    id: 'rws-negotiation-comm',
    category: 'real-world-skills',
    title: 'High-Leverage Negotiation & Communication',
    subtitle: 'Prepare BATNA, anchor calmly, and negotiate win-win agreements.',
    level: 'Intermediate',
    durationMinutes: 11,
    xpReward: 140,
    summary:
      'Negotiation happens everywhere—freelance rates, job offers, vendor contracts, and team priorities. Effective negotiators ask calibrated open-ended questions, quantify the value they deliver, and know their BATNA (Best Alternative To a Negotiated Agreement).',
    keyTakeaways: [
      'Never negotiate defensively on ego; anchor calmly to market benchmarks and client ROI.',
      'Silence after stating your number is powerful—resist the urge to immediately discount yourself.',
      'Follow every verbal agreement with a clear written summary of scope, timeline, and payment milestones.',
    ],
    realWorldExample:
      'When a client asks for a 30% discount, instead of cutting your rate for free, respond: "We can hit that budget if we focus Phase 1 on the core landing page and move the analytics dashboard to Phase 2."',
    practicalExercise:
      'Complete the Interactive Negotiation Scenario Simulator in the Real-World Skills Academy.',
    quiz: [
      {
        id: 'q-rws-1a',
        question: 'What does BATNA stand for in negotiation?',
        options: [
          'Best Alternative To a Negotiated Agreement',
          'Baseline Annual Tax Net Adjustment',
          'Buyer Agreement Terms and Notes',
          'Business Asset Transfer Notice',
        ],
        correctIndex: 0,
        explanation: 'Knowing your strongest fallback option gives you calm leverage at the table.',
      },
    ],
  },
  {
    id: 'rws-career-freelance',
    category: 'real-world-skills',
    title: 'Career Strategy, Resumes & Client Management',
    subtitle: 'Quantify impact in resumes and manage freelance scope professionally.',
    level: 'Beginner',
    durationMinutes: 10,
    xpReward: 120,
    summary:
      'Generic task descriptions ("worked on website") get ignored. Impact-driven resumes follow Action + Metric + Outcome ("Redesigned checkout flow, lifting mobile conversion by 18%"). In freelancing, clear contracts and milestone billing protect both client trust and your time.',
    keyTakeaways: [
      'Lead every resume bullet with a strong action verb and measurable result.',
      'Use the STAR method (Situation, Task, Action, Result) for crisp behavioral interviews.',
      'Always collect an upfront deposit (30%–50%) before starting client project execution.',
    ],
    realWorldExample:
      'Replacing "Helped manage school event budget" with "Managed ₹1.8L festival budget across 14 vendors, cutting printing costs by 22% under deadline" immediately signals ownership.',
    practicalExercise:
      'Test the Resume Impact Transformer and Interview STAR Builder inside Real-World Skills.',
    quiz: [
      {
        id: 'q-rws-2a',
        question: 'Which resume bullet demonstrates the strongest proof of impact?',
        options: [
          'Responsible for social media posts',
          'Grew student newsletter from 200 to 1,450 subscribers in 4 months via weekly referral loops',
          'Hardworking team player good at communication',
          'Attended weekly marketing meetings',
        ],
        correctIndex: 1,
        explanation: 'Specific metrics, timeframe, and mechanism prove tangible results.',
      },
    ],
  },
];
