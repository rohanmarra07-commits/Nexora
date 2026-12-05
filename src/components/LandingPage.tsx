import { ArrowRight, BookOpen, Briefcase, CandlestickChart, Globe2, ShieldCheck, Terminal } from 'lucide-react';
import { MacroArticle } from '../types/nexora';

interface LandingPageProps {
  onEnterPlatform: (initialMode?: 'login' | 'register' | 'demo') => void;
  articles: MacroArticle[];
  lessonCount: number;
  stockCount: number;
}

export function LandingPage({ onEnterPlatform, articles, lessonCount, stockCount }: LandingPageProps) {
  const featuredBrief = articles[0];

  return (
    <div className="min-h-screen bg-[#0B111E] text-slate-100">
      {/* Strict 3-zone Top Bar Contract */}
      <header className="sticky top-0 z-30 border-b border-slate-800/90 bg-[#0B111E]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-8 px-6 py-4">
          <a
            href="#top"
            className="font-display text-lg font-bold tracking-tight text-white whitespace-nowrap shrink-0"
          >
            NEXORA
          </a>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-300">
            <a href="#academies" className="hover:text-white transition-colors whitespace-nowrap shrink-0">
              Academies
            </a>
            <a href="#simulator" className="hover:text-white transition-colors whitespace-nowrap shrink-0">
              Paper Trading
            </a>
            <a href="#macro" className="hover:text-white transition-colors whitespace-nowrap shrink-0">
              Macro Briefs
            </a>
            <a href="#safety" className="hover:text-white transition-colors whitespace-nowrap shrink-0">
              Safety Charter
            </a>
          </nav>

          <button
            type="button"
            onClick={() => onEnterPlatform('demo')}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-400 whitespace-nowrap shrink-0"
          >
            <span>Enter Platform</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </header>

      <main id="top">
        {/* Hero Split */}
        <section className="mx-auto max-w-7xl px-6 pt-12 pb-10 lg:pt-16 lg:pb-14">
          <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12">
            <div className="flex flex-col justify-between lg:col-span-6">
              <div>
                <p className="text-xs font-medium tracking-wide text-blue-400">
                  Financial Literacy · Paper Trading · Venture &amp; Tech Education
                </p>
                <h1 className="mt-4 font-display text-4xl font-bold tracking-tight text-white sm:text-5xl text-balance leading-[1.12]">
                  Real-world money, markets, and venture skills built for the next generation.
                </h1>
                <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-300">
                  Move beyond textbook theory. Practice budgeting and compounding, test stock strategies with ₹10,00,000
                  in simulated capital, model startup unit economics, ship digital products, and decode global
                  macroeconomics in one structured terminal.
                </p>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => onEnterPlatform('demo')}
                  className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-blue-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-400 whitespace-nowrap shrink-0"
                >
                  <span>Launch Interactive Sandbox</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => onEnterPlatform('register')}
                  className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-900/70 px-5 py-3 text-sm font-medium text-slate-200 transition-colors hover:border-slate-500 hover:text-white whitespace-nowrap shrink-0"
                >
                  Create Learner Account
                </button>
                <button
                  type="button"
                  onClick={() => onEnterPlatform('login')}
                  className="px-3 py-3 text-sm font-medium text-slate-400 transition-colors hover:text-white whitespace-nowrap shrink-0"
                >
                  Sign In
                </button>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative h-full min-h-[300px] overflow-hidden rounded-xl border border-slate-800 bg-slate-900">
                <img
                  src="/src/assets/images/hero_nexora_terminal_1796481136985.jpg"
                  alt="NEXORA financial intelligence and simulation workspace"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0B111E] via-[#0B111E]/35 to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-6">
                  <p className="text-xs text-slate-300">
                    Simulated Environment · Educational Only · Zero Real-Money Risk
                  </p>
                  <p className="mt-1 font-display text-lg font-semibold text-white">
                    Interactive Candlestick Terminal, Unit Economics Lab &amp; 8 Core Academies
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* 4-Column Capability Strip below hero */}
          <div className="mt-10 grid grid-cols-1 gap-4 border-t border-slate-800/80 pt-8 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-lg border border-slate-800/90 bg-[#11192B] p-5">
              <p className="text-xs text-slate-400">Interactive Curriculum</p>
              <p className="mt-1 font-mono text-2xl font-semibold text-white tabular-nums">{lessonCount} Modules</p>
              <p className="mt-1.5 text-xs text-slate-400">Beginner to Advanced · Quizzes &amp; Certificates</p>
            </div>
            <div className="rounded-lg border border-slate-800/90 bg-[#11192B] p-5">
              <p className="text-xs text-slate-400">Virtual Trading Capital</p>
              <p className="mt-1 font-mono text-2xl font-semibold text-white tabular-nums">₹10,00,000</p>
              <p className="mt-1.5 text-xs text-slate-400">{stockCount} Simulated Symbols · Journal &amp; Scenarios</p>
            </div>
            <div className="rounded-lg border border-slate-800/90 bg-[#11192B] p-5">
              <p className="text-xs text-slate-400">Startup &amp; Tech Labs</p>
              <p className="mt-1 font-mono text-2xl font-semibold text-white tabular-nums">Live Models</p>
              <p className="mt-1.5 text-xs text-slate-400">Break-Even Math · Idea Scorer · Portfolio</p>
            </div>
            <div className="rounded-lg border border-slate-800/90 bg-[#11192B] p-5">
              <p className="text-xs text-slate-400">Global Macro Intelligence</p>
              <p className="mt-1 font-mono text-2xl font-semibold text-white tabular-nums">{articles.length} Briefs</p>
              <p className="mt-1.5 text-xs text-slate-400">6-Part Breakdown · Verified Sources</p>
            </div>
          </div>
        </section>

        {/* Academies Showcase */}
        <section id="academies" className="mx-auto max-w-7xl border-t border-slate-800/80 px-6 py-14">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-medium text-blue-400">Core Curriculum Ecosystem</p>
              <h2 className="mt-1 font-display text-2xl font-bold text-white sm:text-3xl">
                Eight interconnected academies built around doing, not memorizing.
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onEnterPlatform('demo')}
              className="text-sm font-medium text-blue-400 hover:text-blue-300 whitespace-nowrap shrink-0"
            >
              Explore full workspace →
            </button>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-3">
            <article className="flex flex-col overflow-hidden rounded-xl border border-slate-800 bg-[#11192B]">
              <div className="aspect-[4/3] w-full overflow-hidden bg-slate-900">
                <img
                  src="/src/assets/images/academy_wealth_visual_1796481136412.jpg"
                  alt="Compounding and personal wealth architecture"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="flex flex-1 flex-col p-6">
                <p className="text-xs text-slate-400">Modules 01 &amp; 02 · Wealth &amp; Markets</p>
                <h3 className="mt-2 font-display text-lg font-semibold text-white">
                  Financial Literacy &amp; Stock Market Academy
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-300">
                  Master budgeting, emergency runways, inflation-adjusted compounding, IPO mechanics, P/E valuation,
                  and SIP backtesting with live sliders.
                </p>
              </div>
            </article>

            <article className="flex flex-col overflow-hidden rounded-xl border border-slate-800 bg-[#11192B]">
              <div className="aspect-[4/3] w-full overflow-hidden bg-slate-900">
                <img
                  src="/src/assets/images/venture_lab_visual_1796481136481.jpg"
                  alt="Product design and startup engineering lab"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="flex flex-1 flex-col p-6">
                <p className="text-xs text-slate-400">Modules 04 &amp; 05 · Ventures &amp; Digital Creation</p>
                <h3 className="mt-2 font-display text-lg font-semibold text-white">
                  Entrepreneurship &amp; Tech Creation Lab
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-300">
                  Validate startup unit economics, calculate break-even customer volume, evaluate venture ideas, and
                  publish web &amp; AI projects to your portfolio.
                </p>
              </div>
            </article>

            <article className="flex flex-col overflow-hidden rounded-xl border border-slate-800 bg-[#11192B]">
              <div className="aspect-[4/3] w-full overflow-hidden bg-slate-900">
                <img
                  src="/src/assets/images/geopolitics_globe_visual_1796481136400.jpg"
                  alt="Global maritime trade and macroeconomics map"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="flex flex-1 flex-col p-6">
                <p className="text-xs text-slate-400">Modules 06 &amp; 07 · Macro &amp; Real-World Skills</p>
                <h3 className="mt-2 font-display text-lg font-semibold text-white">
                  Global Macro, Geopolitics &amp; Career Mastery
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-300">
                  Decode interest rates, supply chains, and energy shocks with 6-part intelligence briefs, plus
                  negotiation and resume impact simulators.
                </p>
              </div>
            </article>
          </div>
        </section>

        {/* Simulator & Macro Preview Split */}
        <section id="simulator" className="mx-auto max-w-7xl border-t border-slate-800/80 px-6 py-14">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="rounded-xl border border-slate-800 bg-[#11192B] p-7 lg:col-span-7">
              <div className="flex items-center gap-2.5 text-blue-400">
                <CandlestickChart className="h-5 w-5" aria-hidden="true" />
                <span className="text-xs font-medium">Flagship Simulation</span>
              </div>
              <h2 className="mt-3 font-display text-2xl font-bold text-white">
                Paper Trading Simulator with ₹10,00,000 Virtual Capital
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-300">
                Practice market and limit orders, set stop-loss and target levels, stress-test positions under Flash
                Crash or Rate Cut market regimes, and reflect inside a built-in Trading Journal—all without risking a
                single real rupee.
              </p>

              <div className="mt-6 grid grid-cols-1 gap-4 border-t border-slate-800 pt-5 sm:grid-cols-3">
                <div>
                  <p className="text-xs text-slate-400">Order Controls</p>
                  <p className="mt-1 text-sm font-medium text-white">Market, Limit, SL &amp; Target</p>
                </div>
                <div>
                  <p className="text-xs text-slate-400">Stress Scenarios</p>
                  <p className="mt-1 text-sm font-medium text-white">Crash, Rally &amp; Volatility</p>
                </div>
                <div>
                  <p className="text-xs text-slate-400">Habit Engine</p>
                  <p className="mt-1 text-sm font-medium text-white">Thesis &amp; Mistake Journal</p>
                </div>
              </div>
            </div>

            <div id="macro" className="rounded-xl border border-slate-800 bg-[#11192B] p-7 lg:col-span-5">
              <div className="flex items-center gap-2.5 text-blue-400">
                <Globe2 className="h-5 w-5" aria-hidden="true" />
                <span className="text-xs font-medium">Structured Global Intelligence</span>
              </div>
              {featuredBrief ? (
                <>
                  <p className="mt-4 text-xs text-slate-400">
                    {featuredBrief.category} · {featuredBrief.publishedAt} · {featuredBrief.sourceName}
                  </p>
                  <h3 className="mt-2 font-display text-xl font-semibold text-white">{featuredBrief.title}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-slate-300">{featuredBrief.whatHappened}</p>
                  <p className="mt-3 text-xs leading-relaxed text-slate-400">
                    Key Takeaway: {featuredBrief.learnerTakeaway}
                  </p>
                </>
              ) : null}
            </div>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="flex items-start gap-3 rounded-lg border border-slate-800/80 bg-[#0F172A] p-4">
              <BookOpen className="mt-0.5 h-4 w-4 shrink-0 text-blue-400" aria-hidden="true" />
              <div>
                <p className="text-sm font-medium text-white">XP for Learning, Not Luck</p>
                <p className="mt-1 text-xs text-slate-400">
                  Progress rewards completed lessons, quiz accuracy, and trade journaling—never reckless trading.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3 rounded-lg border border-slate-800/80 bg-[#0F172A] p-4">
              <Briefcase className="mt-0.5 h-4 w-4 shrink-0 text-blue-400" aria-hidden="true" />
              <div>
                <p className="text-sm font-medium text-white">Career &amp; Negotiation Drills</p>
                <p className="mt-1 text-xs text-slate-400">
                  Practice freelance rate defense, scope negotiation, and quantified resume bullets.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3 rounded-lg border border-slate-800/80 bg-[#0F172A] p-4">
              <Terminal className="mt-0.5 h-4 w-4 shrink-0 text-blue-400" aria-hidden="true" />
              <div>
                <p className="text-sm font-medium text-white">Digital Product Showcase</p>
                <p className="mt-1 text-xs text-slate-400">
                  Track website, AI, and automation milestones and publish completed builds to your portfolio.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Financial Safety & Educational Responsibility Charter */}
        <section id="safety" className="mx-auto max-w-7xl border-t border-slate-800/80 px-6 py-12">
          <div className="rounded-xl border border-slate-800 bg-[#11192B] p-6 sm:p-8">
            <div className="flex items-start gap-4">
              <ShieldCheck className="mt-0.5 h-6 w-6 shrink-0 text-emerald-400" aria-hidden="true" />
              <div>
                <h2 className="font-display text-lg font-semibold text-white">
                  Educational Safety &amp; Financial Responsibility Charter
                </h2>
                <p className="mt-2 max-w-4xl text-sm leading-relaxed text-slate-300">
                  NEXORA is strictly an educational ecosystem—not a registered investment advisor, broker, or bank.
                  All trading balances, market quotes, and portfolio returns inside the Paper Trading Simulator are
                  virtual simulations for skill-building. Past or simulated performance never guarantees future real-world
                  returns. Learners under 18 require parental/guardian consent confirmation during onboarding and enjoy
                  privacy-first leaderboard defaults.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-800/80 px-6 py-8">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-4 text-xs text-slate-400 sm:flex-row sm:items-center">
          <p>NEXORA Educational Platform · Simulated Markets &amp; Venture Training</p>
          <div className="flex items-center gap-6">
            <button
              type="button"
              onClick={() => onEnterPlatform('demo')}
              className="hover:text-white transition-colors"
            >
              Demo Workspace
            </button>
            <button
              type="button"
              onClick={() => onEnterPlatform('login')}
              className="hover:text-white transition-colors"
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => onEnterPlatform('register')}
              className="hover:text-white transition-colors"
            >
              Sign Up
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
