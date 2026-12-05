import { useMemo, useState } from 'react';
import { Award, Bookmark, CheckCircle2, PlayCircle, Search } from 'lucide-react';
import {
  calculateBudgetRunway,
  calculateCompoundGrowth,
  simulateHistoricalInvestment,
} from '../lib/financeMath';
import { Lesson, LessonLevel, ModuleCategory, StockSymbol, UserProfile } from '../types/nexora';

interface AcademyViewProps {
  mode: 'financial-literacy' | 'stock-market';
  lessons: Lesson[];
  stocks: StockSymbol[];
  user: UserProfile;
  selectedLessonId: string | null;
  onSelectLesson: (id: string | null) => void;
  onCompleteLesson: (lessonId: string, quizScore: number) => Promise<void>;
  onToggleSaveLesson: (lessonId: string) => Promise<void>;
  onJumpToPaperTrading: () => void;
}

export function AcademyView({
  mode,
  lessons,
  stocks,
  user,
  selectedLessonId,
  onSelectLesson,
  onCompleteLesson,
  onToggleSaveLesson,
  onJumpToPaperTrading,
}: AcademyViewProps) {
  const [levelFilter, setLevelFilter] = useState<'All' | LessonLevel>('All');
  const [search, setSearch] = useState('');
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [quizResult, setQuizResult] = useState<{ score: number; submitted: boolean } | null>(null);
  const [showCertificate, setShowCertificate] = useState(false);

  // Interactive Compound Interest State
  const [principal, setPrincipal] = useState(50000);
  const [monthlySip, setMonthlySip] = useState(5000);
  const [annualReturn, setAnnualReturn] = useState(12);
  const [years, setYears] = useState(15);
  const [inflationRate, setInflationRate] = useState(6);

  // Interactive Budget & Emergency Runway State
  const [monthlyIncome, setMonthlyIncome] = useState(60000);
  const [needsPct, setNeedsPct] = useState(50);
  const [wantsPct, setWantsPct] = useState(30);
  const [savingsPct, setSavingsPct] = useState(20);
  const [currentEmergency, setCurrentEmergency] = useState(45000);

  // Historical Backtester State
  const [backtestMode, setBacktestMode] = useState<'sip' | 'lump-sum'>('sip');
  const [backtestAmount, setBacktestAmount] = useState(5000);
  const [backtestYears, setBacktestYears] = useState(10);
  const [backtestCagr, setBacktestCagr] = useState(13.5);

  const categoryTarget: ModuleCategory = mode === 'financial-literacy' ? 'financial-literacy' : 'stock-market';
  const filteredLessons = useMemo(() => {
    return lessons
      .filter((l) => l.category === categoryTarget)
      .filter((l) => (levelFilter === 'All' ? true : l.level === levelFilter))
      .filter(
        (l) =>
          !search.trim() ||
          l.title.toLowerCase().includes(search.toLowerCase()) ||
          l.subtitle.toLowerCase().includes(search.toLowerCase())
      );
  }, [lessons, categoryTarget, levelFilter, search]);

  const activeLesson =
    filteredLessons.find((l) => l.id === selectedLessonId) ||
    lessons.find((l) => l.id === selectedLessonId && l.category === categoryTarget) ||
    filteredLessons[0] ||
    null;

  const compoundProjection = useMemo(
    () =>
      calculateCompoundGrowth({
        principal,
        monthlyContribution: monthlySip,
        annualRatePct: annualReturn,
        years,
        inflationRatePct: inflationRate,
      }),
    [principal, monthlySip, annualReturn, years, inflationRate]
  );

  const budgetProjection = useMemo(
    () =>
      calculateBudgetRunway({
        monthlyIncome,
        needsPct,
        wantsPct,
        savingsPct,
        currentEmergencyFund: currentEmergency,
        targetMonths: 6,
      }),
    [monthlyIncome, needsPct, wantsPct, savingsPct, currentEmergency]
  );

  const backtestResult = useMemo(
    () =>
      simulateHistoricalInvestment({
        mode: backtestMode,
        amount: backtestAmount,
        years: backtestYears,
        cagrPct: backtestCagr,
        volatilityPct: 16,
      }),
    [backtestMode, backtestAmount, backtestYears, backtestCagr]
  );

  const categoryCompletedCount = lessons.filter(
    (l) => l.category === categoryTarget && user.progress.completedLessonIds.includes(l.id)
  ).length;
  const categoryTotalCount = lessons.filter((l) => l.category === categoryTarget).length;

  async function handleQuizSubmit() {
    if (!activeLesson) return;
    let correct = 0;
    for (const q of activeLesson.quiz) {
      if (answers[q.id] === q.correctIndex) correct += 1;
    }
    const score = activeLesson.quiz.length > 0 ? Math.round((correct / activeLesson.quiz.length) * 100) : 100;
    setQuizResult({ score, submitted: true });
    await onCompleteLesson(activeLesson.id, score);
  }

  function handleSelectLesson(id: string) {
    onSelectLesson(id);
    setAnswers({});
    setQuizResult(null);
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-slate-800 pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-medium text-blue-400">
            {mode === 'financial-literacy' ? 'Module 01 · Personal Finance' : 'Module 02 · Capital Markets'}
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold text-white sm:text-3xl">
            {mode === 'financial-literacy' ? 'Financial Literacy Academy' : 'Stock Market & Investment Academy'}
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            {categoryCompletedCount} of {categoryTotalCount} modules completed · Interactive simulators &amp; quizzes
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {categoryCompletedCount > 0 && (
            <button
              type="button"
              onClick={() => setShowCertificate((v) => !v)}
              className="inline-flex items-center gap-2 rounded-lg border border-emerald-500/40 bg-emerald-950/30 px-3.5 py-2 text-xs font-medium text-emerald-300 hover:bg-emerald-950/50 whitespace-nowrap"
            >
              <Award className="h-4 w-4" aria-hidden="true" />
              <span>{showCertificate ? 'Hide Certificate' : 'View Certificate'}</span>
            </button>
          )}
          {mode === 'stock-market' && (
            <button
              type="button"
              onClick={onJumpToPaperTrading}
              className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-500 whitespace-nowrap"
            >
              Practice in Paper Terminal →
            </button>
          )}
        </div>
      </div>

      {/* Certificate Modal-style Panel */}
      {showCertificate && (
        <div className="rounded-xl border border-emerald-500/40 bg-[#0E182A] p-8 text-center">
          <p className="text-xs font-medium tracking-wide text-emerald-400">
            NEXORA Academy Certificate of Achievement
          </p>
          <h2 className="mt-2 font-display text-2xl font-bold text-white">
            {mode === 'financial-literacy' ? 'Financial Literacy Foundations' : 'Stock Market & Equity Investing'}
          </h2>
          <p className="mt-3 text-sm text-slate-300">
            Awarded to <span className="font-semibold text-white">{user.name}</span> for completing{' '}
            <span className="font-mono font-semibold text-white">{categoryCompletedCount}</span> verified academy
            modules and interactive assessments.
          </p>
          <p className="mt-2 font-mono text-xs text-slate-400">
            Issued {new Date().toISOString().slice(0, 10)} · Educational Credential ID: NX-{user.id.slice(-6).toUpperCase()}
          </p>
        </div>
      )}

      {/* Filter & Search Bar */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="flex items-center gap-1 rounded-lg bg-[#11192B] p-1 border border-slate-800 w-fit">
          {(['All', 'Beginner', 'Intermediate', 'Advanced'] as const).map((lvl) => (
            <button
              key={lvl}
              type="button"
              onClick={() => setLevelFilter(lvl)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                levelFilter === lvl ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              {lvl}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-500" aria-hidden="true" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter lessons..."
            aria-label="Filter academy lessons"
            className="w-full rounded-lg border border-slate-800 bg-[#11192B] py-2 pl-9 pr-3 text-xs text-white placeholder-slate-500 focus:border-blue-500 focus:outline-none"
          />
        </div>
      </div>

      {/* Main Two-Column Curriculum + Lesson Stage */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <aside className="space-y-2.5 lg:col-span-4">
          {filteredLessons.map((lesson, idx) => {
            const completed = user.progress.completedLessonIds.includes(lesson.id);
            const active = activeLesson?.id === lesson.id;
            return (
              <button
                key={lesson.id}
                type="button"
                onClick={() => handleSelectLesson(lesson.id)}
                className={`w-full rounded-xl border p-4 text-left transition-colors ${
                  active
                    ? 'border-blue-500 bg-[#15223B]'
                    : 'border-slate-800 bg-[#11192B] hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-xs text-slate-400">
                  <span>
                    0{idx + 1}. {lesson.level} · {lesson.durationMinutes} min
                  </span>
                  {completed ? (
                    <span className="inline-flex items-center gap-1 text-emerald-400">
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" /> Done
                    </span>
                  ) : (
                    <span className="font-mono text-blue-400">+{lesson.xpReward} XP</span>
                  )}
                </div>
                <p className="mt-1.5 font-display text-sm font-semibold text-white">{lesson.title}</p>
                <p className="mt-1 text-xs text-slate-400">{lesson.subtitle}</p>
              </button>
            );
          })}
          {filteredLessons.length === 0 && (
            <div className="rounded-xl border border-slate-800 bg-[#11192B] p-6 text-center text-xs text-slate-400">
              No lessons match your filter. Reset difficulty filter to view all lessons.
            </div>
          )}
        </aside>

        {activeLesson && (
          <div className="space-y-6 lg:col-span-8">
            <article className="rounded-xl border border-slate-800 bg-[#11192B] p-6">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="text-xs text-slate-400">
                    {activeLesson.level} · {activeLesson.durationMinutes} min read · +{activeLesson.xpReward} XP
                  </p>
                  <h2 className="mt-1.5 font-display text-2xl font-bold text-white">{activeLesson.title}</h2>
                </div>
                <button
                  type="button"
                  onClick={() => onToggleSaveLesson(activeLesson.id)}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                    user.progress.savedLessonIds.includes(activeLesson.id)
                      ? 'border-blue-500 bg-blue-950/50 text-blue-300'
                      : 'border-slate-700 bg-[#0B111E] text-slate-300 hover:text-white'
                  }`}
                >
                  <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{user.progress.savedLessonIds.includes(activeLesson.id) ? 'Saved' : 'Save Lesson'}</span>
                </button>
              </div>

              <p className="mt-4 text-sm leading-relaxed text-slate-200">{activeLesson.summary}</p>

              <div className="mt-6 grid grid-cols-1 gap-5 border-t border-slate-800 pt-5 md:grid-cols-2">
                <div>
                  <h3 className="text-xs font-semibold tracking-wide text-blue-400">Core Principles</h3>
                  <ul className="mt-2.5 space-y-2 text-xs leading-relaxed text-slate-300">
                    {activeLesson.keyTakeaways.map((pt, i) => (
                      <li key={i} className="flex gap-2">
                        <span className="font-mono text-slate-500">0{i + 1}.</span>
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h3 className="text-xs font-semibold tracking-wide text-emerald-400">Real-World Scenario</h3>
                  <p className="mt-2.5 text-xs leading-relaxed text-slate-300">{activeLesson.realWorldExample}</p>
                  <h3 className="mt-4 text-xs font-semibold tracking-wide text-amber-400">Action Exercise</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-300">{activeLesson.practicalExercise}</p>
                </div>
              </div>
            </article>

            {/* Interactive Simulation Lab (Contextual or Always Accessible) */}
            {mode === 'financial-literacy' ? (
              <section className="rounded-xl border border-slate-800 bg-[#11192B] p-6">
                <div className="flex items-center gap-2 text-blue-400">
                  <PlayCircle className="h-4 w-4" aria-hidden="true" />
                  <h3 className="font-display text-base font-semibold text-white">
                    {activeLesson.interactiveWidget === 'budget'
                      ? 'Interactive 50/30/20 Budget & Emergency Fund Runway Lab'
                      : 'Interactive Compound Interest & Purchasing Power Lab'}
                  </h3>
                </div>

                {activeLesson.interactiveWidget === 'budget' ? (
                  <div className="mt-5 grid grid-cols-1 gap-6 md:grid-cols-2">
                    <div className="space-y-4">
                      <div>
                        <label htmlFor="bud-income" className="flex justify-between text-xs text-slate-300">
                          <span>Monthly Net Income</span>
                          <span className="font-mono text-white tabular-nums">
                            ₹{monthlyIncome.toLocaleString('en-IN')}
                          </span>
                        </label>
                        <input
                          id="bud-income"
                          type="range"
                          min={10000}
                          max={250000}
                          step={5000}
                          value={monthlyIncome}
                          onChange={(e) => setMonthlyIncome(Number(e.target.value))}
                          className="mt-1.5 w-full accent-blue-500"
                        />
                      </div>
                      <div>
                        <label htmlFor="bud-needs" className="flex justify-between text-xs text-slate-300">
                          <span>Essential Needs %</span>
                          <span className="font-mono text-white tabular-nums">{needsPct}%</span>
                        </label>
                        <input
                          id="bud-needs"
                          type="range"
                          min={20}
                          max={80}
                          value={needsPct}
                          onChange={(e) => {
                            const val = Number(e.target.value);
                            setNeedsPct(val);
                            setSavingsPct(Math.max(5, 100 - val - wantsPct));
                          }}
                          className="mt-1.5 w-full accent-blue-500"
                        />
                      </div>
                      <div>
                        <label htmlFor="bud-wants" className="flex justify-between text-xs text-slate-300">
                          <span>Lifestyle Wants %</span>
                          <span className="font-mono text-white tabular-nums">{wantsPct}%</span>
                        </label>
                        <input
                          id="bud-wants"
                          type="range"
                          min={5}
                          max={60}
                          value={wantsPct}
                          onChange={(e) => {
                            const val = Number(e.target.value);
                            setWantsPct(val);
                            setSavingsPct(Math.max(0, 100 - needsPct - val));
                          }}
                          className="mt-1.5 w-full accent-blue-500"
                        />
                      </div>
                      <div>
                        <label htmlFor="bud-emg" className="flex justify-between text-xs text-slate-300">
                          <span>Current Emergency Savings</span>
                          <span className="font-mono text-white tabular-nums">
                            ₹{currentEmergency.toLocaleString('en-IN')}
                          </span>
                        </label>
                        <input
                          id="bud-emg"
                          type="range"
                          min={0}
                          max={500000}
                          step={5000}
                          value={currentEmergency}
                          onChange={(e) => setCurrentEmergency(Number(e.target.value))}
                          className="mt-1.5 w-full accent-blue-500"
                        />
                      </div>
                    </div>

                    <div className="space-y-3 rounded-lg border border-slate-800 bg-[#0B111E] p-4">
                      <div className="flex justify-between text-xs">
                        <span className="text-slate-400">Needs Allocation ({needsPct}%)</span>
                        <span className="font-mono text-white tabular-nums">
                          ₹{budgetProjection.needsAmount.toLocaleString('en-IN')}/mo
                        </span>
                      </div>
                      <div className="flex justify-between text-xs">
                        <span className="text-slate-400">Wants Allocation ({wantsPct}%)</span>
                        <span className="font-mono text-white tabular-nums">
                          ₹{budgetProjection.wantsAmount.toLocaleString('en-IN')}/mo
                        </span>
                      </div>
                      <div className="flex justify-between text-xs">
                        <span className="text-slate-400">Savings &amp; Investing ({savingsPct}%)</span>
                        <span className="font-mono text-emerald-400 tabular-nums">
                          ₹{budgetProjection.savingsAmount.toLocaleString('en-IN')}/mo
                        </span>
                      </div>
                      <div className="border-t border-slate-800 pt-3">
                        <p className="text-xs text-slate-400">6-Month Essential Runway Target</p>
                        <p className="mt-1 font-mono text-xl font-semibold text-white tabular-nums">
                          ₹{budgetProjection.targetFund.toLocaleString('en-IN')}
                        </p>
                        <p className="mt-1 text-xs text-blue-400">
                          Current coverage: {budgetProjection.currentCoverageMonths} months ·{' '}
                          {budgetProjection.monthsToTarget === 0
                            ? 'Fully funded!'
                            : `${budgetProjection.monthsToTarget} months to reach 6-month buffer`}
                        </p>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="mt-5 grid grid-cols-1 gap-6 md:grid-cols-12">
                    <div className="space-y-3.5 md:col-span-5">
                      <div>
                        <label htmlFor="cmp-principal" className="flex justify-between text-xs text-slate-300">
                          <span>Starting Principal</span>
                          <span className="font-mono text-white tabular-nums">₹{principal.toLocaleString('en-IN')}</span>
                        </label>
                        <input
                          id="cmp-principal"
                          type="range"
                          min={0}
                          max={500000}
                          step={10000}
                          value={principal}
                          onChange={(e) => setPrincipal(Number(e.target.value))}
                          className="mt-1 w-full accent-blue-500"
                        />
                      </div>
                      <div>
                        <label htmlFor="cmp-sip" className="flex justify-between text-xs text-slate-300">
                          <span>Monthly Contribution</span>
                          <span className="font-mono text-white tabular-nums">₹{monthlySip.toLocaleString('en-IN')}</span>
                        </label>
                        <input
                          id="cmp-sip"
                          type="range"
                          min={500}
                          max={50000}
                          step={500}
                          value={monthlySip}
                          onChange={(e) => setMonthlySip(Number(e.target.value))}
                          className="mt-1 w-full accent-blue-500"
                        />
                      </div>
                      <div>
                        <label htmlFor="cmp-rate" className="flex justify-between text-xs text-slate-300">
                          <span>Expected Annual Return (Illustrative)</span>
                          <span className="font-mono text-white tabular-nums">{annualReturn}%</span>
                        </label>
                        <input
                          id="cmp-rate"
                          type="range"
                          min={4}
                          max={18}
                          step={0.5}
                          value={annualReturn}
                          onChange={(e) => setAnnualReturn(Number(e.target.value))}
                          className="mt-1 w-full accent-blue-500"
                        />
                      </div>
                      <div>
                        <label htmlFor="cmp-years" className="flex justify-between text-xs text-slate-300">
                          <span>Time Horizon</span>
                          <span className="font-mono text-white tabular-nums">{years} Years</span>
                        </label>
                        <input
                          id="cmp-years"
                          type="range"
                          min={3}
                          max={35}
                          value={years}
                          onChange={(e) => setYears(Number(e.target.value))}
                          className="mt-1 w-full accent-blue-500"
                        />
                      </div>
                      <div>
                        <label htmlFor="cmp-inf" className="flex justify-between text-xs text-slate-300">
                          <span>Assumed Inflation Rate</span>
                          <span className="font-mono text-white tabular-nums">{inflationRate}%</span>
                        </label>
                        <input
                          id="cmp-inf"
                          type="range"
                          min={2}
                          max={10}
                          step={0.5}
                          value={inflationRate}
                          onChange={(e) => setInflationRate(Number(e.target.value))}
                          className="mt-1 w-full accent-blue-500"
                        />
                      </div>
                    </div>

                    <div className="flex flex-col justify-between rounded-lg border border-slate-800 bg-[#0B111E] p-4 md:col-span-7">
                      <div className="grid grid-cols-3 gap-3">
                        <div>
                          <p className="text-[11px] text-slate-400">Total Invested</p>
                          <p className="mt-0.5 font-mono text-sm font-semibold text-slate-200 tabular-nums">
                            ₹{compoundProjection.totalContributed.toLocaleString('en-IN')}
                          </p>
                        </div>
                        <div>
                          <p className="text-[11px] text-slate-400">Nominal Value</p>
                          <p className="mt-0.5 font-mono text-sm font-semibold text-blue-400 tabular-nums">
                            ₹{compoundProjection.finalNominal.toLocaleString('en-IN')}
                          </p>
                        </div>
                        <div>
                          <p className="text-[11px] text-slate-400">Inflation-Adjusted</p>
                          <p className="mt-0.5 font-mono text-sm font-semibold text-emerald-400 tabular-nums">
                            ₹{compoundProjection.finalReal.toLocaleString('en-IN')}
                          </p>
                        </div>
                      </div>

                      {/* Responsive SVG Compound Curve */}
                      <div className="mt-4 h-44 w-full">
                        <svg viewBox="0 0 400 150" className="h-full w-full overflow-visible" role="img" aria-label="Compound growth vs inflation chart">
                          {(() => {
                            const maxVal = Math.max(1, compoundProjection.finalNominal);
                            const ptsNominal = compoundProjection.schedule
                              .map((p, i) => {
                                const x = (i / Math.max(1, compoundProjection.schedule.length - 1)) * 380 + 10;
                                const y = 135 - (p.nominalValue / maxVal) * 120;
                                return `${x},${y}`;
                              })
                              .join(' ');
                            const ptsReal = compoundProjection.schedule
                              .map((p, i) => {
                                const x = (i / Math.max(1, compoundProjection.schedule.length - 1)) * 380 + 10;
                                const y = 135 - (p.realValue / maxVal) * 120;
                                return `${x},${y}`;
                              })
                              .join(' ');
                            const ptsContrib = compoundProjection.schedule
                              .map((p, i) => {
                                const x = (i / Math.max(1, compoundProjection.schedule.length - 1)) * 380 + 10;
                                const y = 135 - (p.totalContributed / maxVal) * 120;
                                return `${x},${y}`;
                              })
                              .join(' ');
                            return (
                              <>
                                <line x1="10" y1="135" x2="390" y2="135" stroke="#1E293B" strokeWidth="1" />
                                <polyline fill="none" stroke="#64748B" strokeWidth="1.5" strokeDasharray="4 4" points={ptsContrib} />
                                <polyline fill="none" stroke="#10B981" strokeWidth="2" points={ptsReal} />
                                <polyline fill="none" stroke="#3B82F6" strokeWidth="2.5" points={ptsNominal} />
                              </>
                            );
                          })()}
                        </svg>
                      </div>
                      <p className="text-[11px] text-slate-400">
                        Blue: Nominal compounded total · Emerald: Today&apos;s purchasing power · Dashed: Capital contributed (illustrative math, not guaranteed returns)
                      </p>
                    </div>
                  </div>
                )}
              </section>
            ) : (
              /* Stock Market Historical Investment Time-Machine + Company Fundamentals Table */
              <section className="space-y-6">
                <div className="rounded-xl border border-slate-800 bg-[#11192B] p-6">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h3 className="font-display text-base font-semibold text-white">
                        Historical Investment Time-Machine (Educational Backtest)
                      </h3>
                      <p className="text-xs text-slate-400">
                        Compare hypothetical SIP vs. Lump-Sum growth across market cycles. Past simulated performance does not guarantee future returns.
                      </p>
                    </div>
                    <div className="flex rounded-lg bg-[#0B111E] p-1 border border-slate-800">
                      <button
                        type="button"
                        onClick={() => setBacktestMode('sip')}
                        className={`rounded-md px-3 py-1 text-xs font-medium ${
                          backtestMode === 'sip' ? 'bg-blue-600 text-white' : 'text-slate-400'
                        }`}
                      >
                        Monthly SIP
                      </button>
                      <button
                        type="button"
                        onClick={() => setBacktestMode('lump-sum')}
                        className={`rounded-md px-3 py-1 text-xs font-medium ${
                          backtestMode === 'lump-sum' ? 'bg-blue-600 text-white' : 'text-slate-400'
                        }`}
                      >
                        Lump Sum
                      </button>
                    </div>
                  </div>

                  <div className="mt-5 grid grid-cols-1 gap-6 md:grid-cols-12">
                    <div className="space-y-4 md:col-span-5">
                      <div>
                        <label htmlFor="bt-amt" className="flex justify-between text-xs text-slate-300">
                          <span>{backtestMode === 'sip' ? 'Monthly SIP Amount' : 'One-Time Investment'}</span>
                          <span className="font-mono text-white tabular-nums">₹{backtestAmount.toLocaleString('en-IN')}</span>
                        </label>
                        <input
                          id="bt-amt"
                          type="range"
                          min={backtestMode === 'sip' ? 1000 : 25000}
                          max={backtestMode === 'sip' ? 50000 : 1000000}
                          step={backtestMode === 'sip' ? 1000 : 25000}
                          value={backtestAmount}
                          onChange={(e) => setBacktestAmount(Number(e.target.value))}
                          className="mt-1.5 w-full accent-blue-500"
                        />
                      </div>
                      <div>
                        <label htmlFor="bt-yrs" className="flex justify-between text-xs text-slate-300">
                          <span>Duration</span>
                          <span className="font-mono text-white tabular-nums">{backtestYears} Years</span>
                        </label>
                        <input
                          id="bt-yrs"
                          type="range"
                          min={2}
                          max={20}
                          value={backtestYears}
                          onChange={(e) => setBacktestYears(Number(e.target.value))}
                          className="mt-1.5 w-full accent-blue-500"
                        />
                      </div>
                      <div>
                        <label htmlFor="bt-cagr" className="flex justify-between text-xs text-slate-300">
                          <span>Historical Sector CAGR (Hypothetical)</span>
                          <span className="font-mono text-white tabular-nums">{backtestCagr}%</span>
                        </label>
                        <input
                          id="bt-cagr"
                          type="range"
                          min={6}
                          max={20}
                          step={0.5}
                          value={backtestCagr}
                          onChange={(e) => setBacktestCagr(Number(e.target.value))}
                          className="mt-1.5 w-full accent-blue-500"
                        />
                      </div>
                    </div>

                    <div className="rounded-lg border border-slate-800 bg-[#0B111E] p-4 md:col-span-7">
                      <div className="grid grid-cols-3 gap-3">
                        <div>
                          <p className="text-[11px] text-slate-400">Capital Invested</p>
                          <p className="mt-0.5 font-mono text-sm font-semibold text-white tabular-nums">
                            ₹{backtestResult.totalInvested.toLocaleString('en-IN')}
                          </p>
                        </div>
                        <div>
                          <p className="text-[11px] text-slate-400">Simulated End Value</p>
                          <p className="mt-0.5 font-mono text-sm font-semibold text-blue-400 tabular-nums">
                            ₹{backtestResult.finalValue.toLocaleString('en-IN')}
                          </p>
                        </div>
                        <div>
                          <p className="text-[11px] text-slate-400">Absolute Gain</p>
                          <p className="mt-0.5 font-mono text-sm font-semibold text-emerald-400 tabular-nums">
                            +{backtestResult.absoluteReturnPct}%
                          </p>
                        </div>
                      </div>
                      <div className="mt-4 flex h-28 items-end gap-1.5 border-b border-slate-800 pb-2">
                        {backtestResult.points.map((pt) => {
                          const hPct = Math.max(8, Math.round((pt.portfolioValue / backtestResult.finalValue) * 100));
                          return (
                            <div key={pt.yearLabel} className="flex flex-1 flex-col items-center gap-1">
                              <div
                                className="w-full rounded-t bg-blue-500/80 transition-all"
                                style={{ height: `${hPct}%` }}
                                title={`${pt.yearLabel}: ₹${pt.portfolioValue.toLocaleString('en-IN')}`}
                              />
                              <span className="font-mono text-[9px] text-slate-500">{pt.yearLabel.replace('Yr ', 'Y')}</span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Company Fundamental Analysis Explorer */}
                <div className="rounded-xl border border-slate-800 bg-[#11192B] p-6">
                  <h3 className="font-display text-base font-semibold text-white">
                    Simulated Equity Fundamentals Explorer
                  </h3>
                  <p className="mt-1 text-xs text-slate-400">
                    Study Market Cap, P/E valuation multiples, Return on Equity (ROE), and Dividend Yields across sectors.
                  </p>
                  <div className="mt-4 overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-slate-800 text-slate-400">
                          <th className="py-2.5 pr-4 font-medium">Company</th>
                          <th className="py-2.5 pr-4 font-medium">Sector</th>
                          <th className="py-2.5 pr-4 text-right font-medium">Ref Price</th>
                          <th className="py-2.5 pr-4 text-right font-medium">P/E</th>
                          <th className="py-2.5 pr-4 text-right font-medium">ROE</th>
                          <th className="py-2.5 text-right font-medium">Div Yield</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/70">
                        {stocks.slice(0, 6).map((s) => (
                          <tr key={s.symbol} className="hover:bg-slate-800/30">
                            <td className="py-2.5 pr-4 font-medium text-white">{s.symbol}</td>
                            <td className="py-2.5 pr-4 text-slate-400">{s.sector}</td>
                            <td className="py-2.5 pr-4 text-right font-mono text-slate-200 tabular-nums">
                              ₹{s.basePrice.toLocaleString('en-IN')}
                            </td>
                            <td className="py-2.5 pr-4 text-right font-mono text-slate-200 tabular-nums">{s.peRatio}x</td>
                            <td className="py-2.5 pr-4 text-right font-mono text-emerald-400 tabular-nums">{s.roePercent}%</td>
                            <td className="py-2.5 text-right font-mono text-slate-300 tabular-nums">
                              {s.dividendYieldPercent}%
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </section>
            )}

            {/* Knowledge Check Quiz */}
            <section className="rounded-xl border border-slate-800 bg-[#11192B] p-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-display text-lg font-semibold text-white">Module Knowledge Check</h3>
                  <p className="text-xs text-slate-400">
                    Complete this check to earn +{activeLesson.xpReward} XP and mark the lesson complete.
                  </p>
                </div>
                {user.progress.quizScores[activeLesson.id] !== undefined && (
                  <span className="font-mono text-xs text-emerald-400 tabular-nums">
                    Best Score: {user.progress.quizScores[activeLesson.id]}%
                  </span>
                )}
              </div>

              <div className="mt-5 space-y-5">
                {activeLesson.quiz.map((q, qIdx) => (
                  <div key={q.id} className="rounded-lg border border-slate-800 bg-[#0B111E] p-4">
                    <p className="text-sm font-medium text-white">
                      {qIdx + 1}. {q.question}
                    </p>
                    <div className="mt-3 space-y-2">
                      {q.options.map((opt, optIdx) => {
                        const selected = answers[q.id] === optIdx;
                        const isCorrect = q.correctIndex === optIdx;
                        return (
                          <label
                            key={optIdx}
                            className={`flex cursor-pointer items-center gap-3 rounded-lg border px-3.5 py-2.5 text-xs transition-colors ${
                              quizResult?.submitted
                                ? isCorrect
                                  ? 'border-emerald-500/60 bg-emerald-950/30 text-emerald-200'
                                  : selected
                                  ? 'border-red-500/60 bg-red-950/30 text-red-200'
                                  : 'border-slate-800 text-slate-400'
                                : selected
                                ? 'border-blue-500 bg-blue-950/40 text-white'
                                : 'border-slate-800 text-slate-300 hover:border-slate-700'
                            }`}
                          >
                            <input
                              type="radio"
                              name={q.id}
                              checked={selected}
                              onChange={() => setAnswers((prev) => ({ ...prev, [q.id]: optIdx }))}
                              className="accent-blue-500"
                            />
                            <span>{opt}</span>
                          </label>
                        );
                      })}
                    </div>
                    {quizResult?.submitted && (
                      <p className="mt-2.5 text-xs text-slate-300">
                        Explanation: {q.explanation}
                      </p>
                    )}
                  </div>
                ))}
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
                <button
                  type="button"
                  onClick={handleQuizSubmit}
                  className="rounded-lg bg-blue-600 px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-blue-500"
                >
                  Submit Quiz &amp; Complete Lesson
                </button>
                {quizResult?.submitted && (
                  <p className="font-mono text-xs font-semibold text-emerald-400 tabular-nums">
                    Score: {quizResult.score}% · Lesson Recorded
                  </p>
                )}
              </div>
            </section>
          </div>
        )}
      </div>
    </div>
  );
}
