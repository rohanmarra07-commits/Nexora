import { ArrowRight, Award, BookmarkCheck, Flame, TrendingUp } from 'lucide-react';
import { calculateKnowledgeScore, calculateLevelFromXp, getEarnedBadges } from '../lib/gamification';
import { computePortfolioSummary, getLiveSimulatedPrice } from '../lib/paperTradingEngine';
import { Lesson, MacroArticle, StockSymbol, UserProfile } from '../types/nexora';

interface DashboardViewProps {
  user: UserProfile;
  lessons: Lesson[];
  stocks: StockSymbol[];
  articles: MacroArticle[];
  onNavigate: (tab: string) => void;
  onOpenLesson: (lesson: Lesson) => void;
  onCompleteChallenge: (challengeId: string) => void;
}

const WEEKLY_CHALLENGES = [
  {
    id: 'chg-compound-check',
    title: 'Run an Inflation-Adjusted Compounding Simulation',
    detail: 'Compare 12% nominal growth vs. 6% inflation over 20 years in Financial Literacy.',
    xp: 75,
    targetTab: 'financial-literacy',
  },
  {
    id: 'chg-risk-journal',
    title: 'Document 1 Trade Thesis in the Paper Trading Journal',
    detail: 'Practice disciplined decision-making by recording your entry reason and risk level.',
    xp: 75,
    targetTab: 'paper-trading',
  },
  {
    id: 'chg-macro-read',
    title: 'Analyze a Central Bank or Trade Intelligence Brief',
    detail: 'Review how interest rates or shipping routes affect equity sectors.',
    xp: 75,
    targetTab: 'macro-geopolitics',
  },
];

export function DashboardView({
  user,
  lessons,
  stocks,
  articles,
  onNavigate,
  onOpenLesson,
  onCompleteChallenge,
}: DashboardViewProps) {
  const levelInfo = calculateLevelFromXp(user.progress.xp);
  const knowledgeScore = calculateKnowledgeScore(user.progress, lessons.length);
  const badges = getEarnedBadges({
    progress: user.progress,
    tradeCount: user.paperTrading.orders.length,
    journalCount: user.paperTrading.journal.length,
    projectCount: user.techProjects.length,
  });

  const priceMap: Record<string, number> = {};
  for (const s of stocks) {
    priceMap[s.symbol] = getLiveSimulatedPrice(s, user.paperTrading.activeScenario, 0);
  }
  const portfolio = computePortfolioSummary(user.paperTrading, priceMap);

  const recommendedLessons = lessons
    .filter((l) => !user.progress.completedLessonIds.includes(l.id))
    .slice(0, 3);
  const savedLessons = lessons.filter((l) => user.progress.savedLessonIds.includes(l.id));

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <section className="flex flex-col justify-between gap-6 rounded-xl border border-slate-800 bg-[#11192B] p-6 lg:flex-row lg:items-center">
        <div>
          <p className="text-xs font-medium text-blue-400">
            Level {levelInfo.level} · {levelInfo.title} · {user.preferences.experienceLevel} Track
          </p>
          <h1 className="mt-1.5 font-display text-2xl font-bold text-white sm:text-3xl">
            Welcome back, {user.name.split(' ')[0]}
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-slate-300">
            Focus areas: {user.preferences.learningGoals.slice(0, 3).join(' · ')}. Earn XP by mastering concepts,
            passing quizzes, and journaling decisions.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('paper-trading')}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-blue-500 whitespace-nowrap"
          >
            <span>Open Paper Terminal</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => onNavigate('mentor')}
            className="rounded-lg border border-slate-700 bg-[#0B111E] px-4 py-2.5 text-xs font-medium text-slate-200 transition-colors hover:border-blue-500 hover:text-white whitespace-nowrap"
          >
            Ask Personal Mentor
          </button>
          <button
            type="button"
            onClick={() => onNavigate('careers')}
            className="rounded-lg border border-slate-700 bg-[#0B111E] px-4 py-2.5 text-xs font-medium text-slate-200 transition-colors hover:border-slate-500 hover:text-white whitespace-nowrap"
          >
            Career PDF Guides
          </button>
        </div>
      </section>

      {/* Primary KPI Strip */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border border-slate-800 bg-[#11192B] p-5">
          <p className="text-xs text-slate-400">Financial Knowledge Score</p>
          <p className="mt-1.5 font-mono text-2xl font-semibold text-white tabular-nums">{knowledgeScore} / 100</p>
          <p className="mt-1.5 text-xs text-slate-400">
            {user.progress.completedLessonIds.length} of {lessons.length} lessons completed
          </p>
        </div>

        <div className="rounded-xl border border-slate-800 bg-[#11192B] p-5">
          <div className="flex items-center justify-between">
            <p className="text-xs text-slate-400">Learning Momentum</p>
            <Flame className="h-4 w-4 text-amber-400" aria-hidden="true" />
          </div>
          <p className="mt-1.5 font-mono text-2xl font-semibold text-white tabular-nums">
            {user.progress.streakDays} Days · {user.progress.xp} XP
          </p>
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
            <div className="h-full bg-blue-500 transition-all" style={{ width: `${levelInfo.progressPct}%` }} />
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-[#11192B] p-5">
          <div className="flex items-center justify-between">
            <p className="text-xs text-slate-400">Simulated Portfolio</p>
            <TrendingUp className="h-4 w-4 text-blue-400" aria-hidden="true" />
          </div>
          <p className="mt-1.5 font-mono text-2xl font-semibold text-white tabular-nums">
            ₹{portfolio.totalPortfolioValue.toLocaleString('en-IN')}
          </p>
          <p
            className={`mt-1.5 font-mono text-xs tabular-nums ${
              portfolio.totalReturn >= 0 ? 'text-emerald-400' : 'text-red-400'
            }`}
          >
            {portfolio.totalReturn >= 0 ? '▲' : '▼'} {portfolio.totalReturnPct >= 0 ? '+' : ''}
            {portfolio.totalReturnPct}% virtual return
          </p>
        </div>

        <div className="rounded-xl border border-slate-800 bg-[#11192B] p-5">
          <div className="flex items-center justify-between">
            <p className="text-xs text-slate-400">Ventures &amp; Builds</p>
            <Award className="h-4 w-4 text-emerald-400" aria-hidden="true" />
          </div>
          <p className="mt-1.5 font-mono text-2xl font-semibold text-white tabular-nums whitespace-nowrap">
            {user.businessSimulations.length} Sims · {user.techProjects.length} Apps
          </p>
          <p className="mt-1.5 text-xs text-slate-400">
            {badges.filter((b) => b.earned).length} of {badges.length} badges unlocked
          </p>
        </div>
      </section>

      {/* Recommended Lessons + Weekly Challenges */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-xl border border-slate-800 bg-[#11192B] p-6 lg:col-span-7">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-lg font-semibold text-white">Recommended Next Lessons</h2>
              <p className="text-xs text-slate-400">Structured progression matched to your track</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('financial-literacy')}
              className="text-xs font-medium text-blue-400 hover:text-blue-300"
            >
              View all lessons →
            </button>
          </div>

          <div className="mt-5 divide-y divide-slate-800/80">
            {recommendedLessons.length > 0 ? (
              recommendedLessons.map((lesson) => (
                <div key={lesson.id} className="flex flex-col justify-between gap-3 py-4 first:pt-0 last:pb-0 sm:flex-row sm:items-center">
                  <div>
                    <p className="text-xs text-slate-400">
                      {lesson.level} · {lesson.durationMinutes} min · +{lesson.xpReward} XP
                    </p>
                    <h3 className="mt-1 text-sm font-semibold text-white">{lesson.title}</h3>
                    <p className="mt-0.5 text-xs text-slate-400">{lesson.subtitle}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenLesson(lesson)}
                    className="rounded-lg border border-slate-700 bg-[#0B111E] px-3.5 py-2 text-xs font-medium text-slate-200 transition-colors hover:border-blue-500 hover:text-white whitespace-nowrap shrink-0"
                  >
                    Start Lesson
                  </button>
                </div>
              ))
            ) : (
              <p className="py-4 text-sm text-emerald-400">
                All core lessons completed. Explore advanced simulators or publish a tech project!
              </p>
            )}
          </div>

          {savedLessons.length > 0 && (
            <div className="mt-6 border-t border-slate-800 pt-4">
              <div className="flex items-center gap-2 text-xs font-medium text-slate-300">
                <BookmarkCheck className="h-4 w-4 text-blue-400" aria-hidden="true" />
                <span>Saved Lessons ({savedLessons.length})</span>
              </div>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {savedLessons.map((sl) => (
                  <button
                    key={sl.id}
                    type="button"
                    onClick={() => onOpenLesson(sl)}
                    className="rounded-md border border-slate-700 bg-[#0B111E] px-3 py-1.5 text-xs text-slate-300 hover:border-slate-500 hover:text-white"
                  >
                    {sl.title}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="rounded-xl border border-slate-800 bg-[#11192B] p-6 lg:col-span-5">
          <h2 className="font-display text-lg font-semibold text-white">Weekly Practice Challenges</h2>
          <p className="text-xs text-slate-400">Build steady habits across finance, trading, and macro</p>

          <div className="mt-5 space-y-3">
            {WEEKLY_CHALLENGES.map((ch) => {
              const done = user.progress.completedChallengeIds.includes(ch.id);
              return (
                <div key={ch.id} className="rounded-lg border border-slate-800 bg-[#0B111E] p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs text-slate-400">+{ch.xp} XP · {done ? 'Completed' : 'Active'}</p>
                      <h3 className="mt-1 text-sm font-medium text-white">{ch.title}</h3>
                      <p className="mt-1 text-xs text-slate-400">{ch.detail}</p>
                    </div>
                  </div>
                  <div className="mt-3 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onNavigate(ch.targetTab)}
                      className="rounded-md border border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-slate-500 hover:text-white"
                    >
                      Go to Module
                    </button>
                    {!done && (
                      <button
                        type="button"
                        onClick={() => onCompleteChallenge(ch.id)}
                        className="rounded-md bg-blue-600/20 px-3 py-1.5 text-xs font-medium text-blue-300 hover:bg-blue-600/30"
                      >
                        Mark Complete
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Badges & Latest Macro Briefs */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-xl border border-slate-800 bg-[#11192B] p-6 lg:col-span-6">
          <h2 className="font-display text-lg font-semibold text-white">Achievement Badges</h2>
          <p className="text-xs text-slate-400">Earned via mastery, journaling, and shipping projects</p>
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {badges.map((b) => (
              <div
                key={b.id}
                className={`rounded-lg border p-3.5 ${
                  b.earned ? 'border-emerald-500/40 bg-emerald-950/20' : 'border-slate-800 bg-[#0B111E] opacity-70'
                }`}
              >
                <p className={`text-xs font-medium ${b.earned ? 'text-emerald-400' : 'text-slate-500'}`}>
                  {b.earned ? 'Unlocked' : 'Locked'}
                </p>
                <p className="mt-1 text-sm font-semibold text-white">{b.title}</p>
                <p className="mt-0.5 text-xs text-slate-400">{b.description}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-[#11192B] p-6 lg:col-span-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-lg font-semibold text-white">Latest Macro Intelligence</h2>
              <p className="text-xs text-slate-400">How global events ripple into businesses and portfolios</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('macro-geopolitics')}
              className="text-xs font-medium text-blue-400 hover:text-blue-300"
            >
              Read briefs →
            </button>
          </div>
          <div className="mt-4 divide-y divide-slate-800/80">
            {articles.slice(0, 3).map((art) => (
              <div key={art.id} className="py-3.5 first:pt-0 last:pb-0">
                <p className="text-xs text-slate-400">
                  {art.category} · {art.publishedAt} · {art.sourceName}
                </p>
                <h3 className="mt-1 text-sm font-semibold text-white">{art.title}</h3>
                <p className="mt-1 text-xs text-slate-300 line-clamp-2">{art.learnerTakeaway}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
