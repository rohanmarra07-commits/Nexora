import { useMemo, useState } from 'react';
import { Lightbulb, Save, Sparkles } from 'lucide-react';
import { apiRequest } from '../api/client';
import { calculateUnitEconomics } from '../lib/financeMath';
import { Lesson, UserProfile } from '../types/nexora';

interface EntrepreneurshipViewProps {
  user: UserProfile;
  lessons: Lesson[];
  onUserUpdated: (user: UserProfile) => void;
  onCompleteLesson: (lessonId: string, quizScore: number) => Promise<void>;
}

const STARTUP_BLUEPRINTS = [
  {
    domain: 'EdTech & Students',
    budget: 'Under ₹5,000',
    idea: 'Micro-Cohort Exam Prep & Peer Doubt Marketplace for Class 10–12',
    revenueModel: '₹499/month subscription + 15% peer tutor fee',
    firstCustomerStep: 'Interview 15 students in two local coaching WhatsApp groups about their hardest subject bottleneck.',
  },
  {
    domain: 'Local SMB SaaS',
    budget: 'Under ₹10,000',
    idea: 'Automated WhatsApp Appointment & Renewal Tracker for Clinics & Fitness Studios',
    revenueModel: '₹1,499/month B2B SaaS retainer',
    firstCustomerStep: 'Offer a free 14-day setup to 5 neighborhood clinics and measure missed-appointment reduction.',
  },
  {
    domain: 'Creator & D2C',
    budget: '₹10,000–₹25,000',
    idea: 'Ergonomic Desk Mat & Cable Kit for Student Coders',
    revenueModel: 'Direct-to-Consumer at ₹1,299/unit (45% gross margin)',
    firstCustomerStep: 'Pre-sell 25 units on campus or developer Discord servers before placing bulk inventory.',
  },
  {
    domain: 'AI & Automation',
    budget: 'Under ₹5,000',
    idea: 'RFP & Proposal Drafting Copilot for Freelance Video Editors & Agencies',
    revenueModel: '₹999/month SaaS + ₹4,999 custom onboarding',
    firstCustomerStep: 'Collect 10 real client briefs and automate a 60-second proposal PDF prototype.',
  },
];

export function EntrepreneurshipView({
  user,
  lessons,
  onUserUpdated,
  onCompleteLesson,
}: EntrepreneurshipViewProps) {
  const entLessons = lessons.filter((l) => l.category === 'entrepreneurship');
  const [ventureName, setVentureName] = useState('CampusStudy Pro');
  const [productType, setProductType] = useState('Digital SaaS');
  const [unitPrice, setUnitPrice] = useState(999);
  const [unitCost, setUnitCost] = useState(180);
  const [fixedMonthlyCost, setFixedMonthlyCost] = useState(12000);
  const [marketingBudget, setMarketingBudget] = useState(8000);
  const [cac, setCac] = useState(250);
  const [monthlyLeads, setMonthlyLeads] = useState(320);
  const [conversionRatePct, setConversionRatePct] = useState(12);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);

  // Idea Generator & Evaluator
  const [ideaIndex, setIdeaIndex] = useState(0);
  const [evalIdeaName, setEvalIdeaName] = useState('');
  const [scoreUrgency, setScoreUrgency] = useState(4);
  const [scoreMargin, setScoreMargin] = useState(4);
  const [scoreReach, setScoreReach] = useState(3);
  const [scoreMoat, setScoreMoat] = useState(3);

  const econ = useMemo(
    () =>
      calculateUnitEconomics({
        unitPrice,
        unitCost,
        fixedMonthlyCost,
        marketingBudget,
        cac,
        monthlyLeads,
        conversionRatePct,
      }),
    [unitPrice, unitCost, fixedMonthlyCost, marketingBudget, cac, monthlyLeads, conversionRatePct]
  );

  const currentBlueprint = STARTUP_BLUEPRINTS[ideaIndex % STARTUP_BLUEPRINTS.length];
  const evalWeightedScore = Math.round(((scoreUrgency * 1.4 + scoreMargin * 1.2 + scoreReach * 1.2 + scoreMoat) / 24) * 100);

  async function handleSaveSimulation(e: React.FormEvent) {
    e.preventDefault();
    setSaveMessage(null);
    const res = await apiRequest<{ user: UserProfile }>('/api/business/simulations', {
      method: 'POST',
      body: JSON.stringify({
        name: ventureName,
        productType,
        unitPrice,
        unitCost,
        fixedMonthlyCost,
        marketingBudget,
        cac,
        monthlyLeads,
        conversionRatePct,
      }),
    });
    onUserUpdated(res.user);
    setSaveMessage(`Saved "${ventureName}" simulation to your profile (+45 XP).`);
  }

  return (
    <div className="space-y-8">
      <div className="border-b border-slate-800 pb-6">
        <p className="text-xs font-medium text-blue-400">Module 04 · Venture Creation</p>
        <h1 className="mt-1 font-display text-2xl font-bold text-white sm:text-3xl">
          Entrepreneurship &amp; Business Building Academy
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          Model pricing, unit economics, customer acquisition, and startup feasibility before spending capital.
        </p>
      </div>

      {/* Interactive Business Unit Economics Simulator */}
      <section className="rounded-xl border border-slate-800 bg-[#11192B] p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-lg font-semibold text-white">
              Interactive Startup Unit Economics &amp; Profit Simulator
            </h2>
            <p className="text-xs text-slate-400">
              Adjust pricing, COGS, fixed costs, and marketing funnel metrics to test break-even speed.
            </p>
          </div>
          {saveMessage && <p className="text-xs text-emerald-400">{saveMessage}</p>}
        </div>

        <form onSubmit={handleSaveSimulation} className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-5">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="biz-name" className="block text-xs text-slate-300">
                  Venture Name
                </label>
                <input
                  id="biz-name"
                  type="text"
                  required
                  value={ventureName}
                  onChange={(e) => setVentureName(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-700 bg-[#0B111E] px-3 py-2 text-xs text-white"
                />
              </div>
              <div>
                <label htmlFor="biz-type" className="block text-xs text-slate-300">
                  Business Model
                </label>
                <select
                  id="biz-type"
                  value={productType}
                  onChange={(e) => setProductType(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-700 bg-[#0B111E] px-3 py-2 text-xs text-white"
                >
                  <option value="Digital SaaS">Digital SaaS Subscription</option>
                  <option value="D2C Product">D2C Physical Product</option>
                  <option value="Productized Service">Productized Agency Service</option>
                  <option value="Cohort Course">Micro-Cohort Education</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="biz-price" className="block text-xs text-slate-300">
                  Unit Price (₹)
                </label>
                <input
                  id="biz-price"
                  type="number"
                  min={50}
                  value={unitPrice}
                  onChange={(e) => setUnitPrice(Number(e.target.value))}
                  className="mt-1 w-full rounded-lg border border-slate-700 bg-[#0B111E] px-3 py-2 font-mono text-xs text-white"
                />
              </div>
              <div>
                <label htmlFor="biz-cost" className="block text-xs text-slate-300">
                  Direct Cost / COGS (₹)
                </label>
                <input
                  id="biz-cost"
                  type="number"
                  min={0}
                  value={unitCost}
                  onChange={(e) => setUnitCost(Number(e.target.value))}
                  className="mt-1 w-full rounded-lg border border-slate-700 bg-[#0B111E] px-3 py-2 font-mono text-xs text-white"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="biz-fixed" className="block text-xs text-slate-300">
                  Fixed Monthly Overhead (₹)
                </label>
                <input
                  id="biz-fixed"
                  type="number"
                  min={0}
                  value={fixedMonthlyCost}
                  onChange={(e) => setFixedMonthlyCost(Number(e.target.value))}
                  className="mt-1 w-full rounded-lg border border-slate-700 bg-[#0B111E] px-3 py-2 font-mono text-xs text-white"
                />
              </div>
              <div>
                <label htmlFor="biz-mkt" className="block text-xs text-slate-300">
                  Monthly Marketing Spend (₹)
                </label>
                <input
                  id="biz-mkt"
                  type="number"
                  min={0}
                  value={marketingBudget}
                  onChange={(e) => setMarketingBudget(Number(e.target.value))}
                  className="mt-1 w-full rounded-lg border border-slate-700 bg-[#0B111E] px-3 py-2 font-mono text-xs text-white"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              <div>
                <label htmlFor="biz-leads" className="block text-[11px] text-slate-400">
                  Monthly Leads
                </label>
                <input
                  id="biz-leads"
                  type="number"
                  min={0}
                  value={monthlyLeads}
                  onChange={(e) => setMonthlyLeads(Number(e.target.value))}
                  className="mt-1 w-full rounded-lg border border-slate-700 bg-[#0B111E] px-2.5 py-2 font-mono text-xs text-white"
                />
              </div>
              <div>
                <label htmlFor="biz-conv" className="block text-[11px] text-slate-400">
                  Conv. Rate %
                </label>
                <input
                  id="biz-conv"
                  type="number"
                  min={1}
                  max={100}
                  value={conversionRatePct}
                  onChange={(e) => setConversionRatePct(Number(e.target.value))}
                  className="mt-1 w-full rounded-lg border border-slate-700 bg-[#0B111E] px-2.5 py-2 font-mono text-xs text-white"
                />
              </div>
              <div>
                <label htmlFor="biz-cac" className="block text-[11px] text-slate-400">
                  Est. CAC (₹)
                </label>
                <input
                  id="biz-cac"
                  type="number"
                  min={10}
                  value={cac}
                  onChange={(e) => setCac(Number(e.target.value))}
                  className="mt-1 w-full rounded-lg border border-slate-700 bg-[#0B111E] px-2.5 py-2 font-mono text-xs text-white"
                />
              </div>
            </div>

            <button
              type="submit"
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 py-2.5 text-xs font-semibold text-white hover:bg-blue-500"
            >
              <Save className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Save Business Model (+45 XP)</span>
            </button>
          </div>

          {/* Live Financial Output & 12-Month Trajectory */}
          <div className="flex flex-col justify-between rounded-xl border border-slate-800 bg-[#0B111E] p-5 lg:col-span-7">
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              <div>
                <p className="text-[11px] text-slate-400">Gross Margin</p>
                <p className="mt-1 font-mono text-lg font-semibold text-white tabular-nums">{econ.grossMarginPct}%</p>
              </div>
              <div>
                <p className="text-[11px] text-slate-400">Break-Even Volume</p>
                <p className="mt-1 font-mono text-lg font-semibold text-blue-400 tabular-nums">
                  {Number.isFinite(econ.breakEvenUnits) ? `${econ.breakEvenUnits} units` : 'Unprofitable'}
                </p>
              </div>
              <div>
                <p className="text-[11px] text-slate-400">Est. Monthly Revenue</p>
                <p className="mt-1 font-mono text-lg font-semibold text-white tabular-nums">
                  ₹{econ.monthlyRevenue.toLocaleString('en-IN')}
                </p>
              </div>
              <div>
                <p className="text-[11px] text-slate-400">Month-1 Net Profit</p>
                <p
                  className={`mt-1 font-mono text-lg font-semibold tabular-nums ${
                    econ.monthlyNetProfit >= 0 ? 'text-emerald-400' : 'text-red-400'
                  }`}
                >
                  {econ.monthlyNetProfit >= 0 ? '+' : ''}₹{econ.monthlyNetProfit.toLocaleString('en-IN')}
                </p>
              </div>
            </div>

            <div className="mt-6">
              <p className="text-xs text-slate-400">12-Month Projected Net Profit Trajectory (8% monthly customer compounding)</p>
              <div className="mt-3 flex h-36 items-end gap-1.5 border-b border-slate-800 pb-2">
                {econ.projection12Months.map((pt) => {
                  const maxAbs = Math.max(
                    ...econ.projection12Months.map((x) => Math.abs(x.profit)),
                    1000
                  );
                  const hPct = Math.max(10, Math.round((Math.abs(pt.profit) / maxAbs) * 100));
                  return (
                    <div key={pt.month} className="flex flex-1 flex-col items-center gap-1">
                      <div
                        className={`w-full rounded-t ${pt.profit >= 0 ? 'bg-emerald-500/80' : 'bg-red-500/70'}`}
                        style={{ height: `${hPct}%` }}
                        title={`Month ${pt.month}: ₹${pt.profit.toLocaleString('en-IN')}`}
                      />
                      <span className="font-mono text-[9px] text-slate-500">M{pt.month}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            {user.businessSimulations.length > 0 && (
              <div className="mt-4 border-t border-slate-800 pt-3">
                <p className="text-xs font-medium text-slate-300">
                  Saved Simulations ({user.businessSimulations.length})
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {user.businessSimulations.slice(0, 4).map((sim) => (
                    <span
                      key={sim.id}
                      className="rounded border border-slate-800 bg-[#11192B] px-2.5 py-1 text-[11px] text-slate-300"
                    >
                      {sim.name} · ₹{sim.unitPrice}/unit
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </form>
      </section>

      {/* Startup Idea Generator + Business Idea Evaluator */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-xl border border-slate-800 bg-[#11192B] p-6 lg:col-span-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-blue-400">
              <Lightbulb className="h-4 w-4" aria-hidden="true" />
              <h2 className="font-display text-lg font-semibold text-white">Startup Idea Generator</h2>
            </div>
            <button
              type="button"
              onClick={() => setIdeaIndex((i) => i + 1)}
              className="rounded-lg border border-slate-700 bg-[#0B111E] px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-blue-500"
            >
              Generate Next Concept
            </button>
          </div>

          <div className="mt-5 rounded-lg border border-slate-800 bg-[#0B111E] p-5">
            <p className="text-xs text-blue-400">
              {currentBlueprint.domain} · Capital Needed: {currentBlueprint.budget}
            </p>
            <h3 className="mt-2 font-display text-lg font-semibold text-white">{currentBlueprint.idea}</h3>
            <p className="mt-2 text-xs text-slate-300">Revenue Model: {currentBlueprint.revenueModel}</p>
            <p className="mt-2 text-xs text-emerald-400">
              Validation Step: {currentBlueprint.firstCustomerStep}
            </p>
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-[#11192B] p-6 lg:col-span-6">
          <div className="flex items-center gap-2 text-blue-400">
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            <h2 className="font-display text-lg font-semibold text-white">Business Idea Evaluator</h2>
          </div>

          <div className="mt-4 space-y-3">
            <div>
              <label htmlFor="eval-idea" className="block text-xs text-slate-300">
                Your Startup Concept
              </label>
              <input
                id="eval-idea"
                type="text"
                value={evalIdeaName}
                onChange={(e) => setEvalIdeaName(e.target.value)}
                placeholder="e.g., Campus book rental & summary exchange"
                className="mt-1 w-full rounded-lg border border-slate-700 bg-[#0B111E] px-3 py-2 text-xs text-white"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="ev-urg" className="flex justify-between text-[11px] text-slate-300">
                  <span>Problem Urgency</span>
                  <span className="font-mono">{scoreUrgency}/5</span>
                </label>
                <input
                  id="ev-urg"
                  type="range"
                  min={1}
                  max={5}
                  value={scoreUrgency}
                  onChange={(e) => setScoreUrgency(Number(e.target.value))}
                  className="mt-1 w-full accent-blue-500"
                />
              </div>
              <div>
                <label htmlFor="ev-mar" className="flex justify-between text-[11px] text-slate-300">
                  <span>Gross Margin Potential</span>
                  <span className="font-mono">{scoreMargin}/5</span>
                </label>
                <input
                  id="ev-mar"
                  type="range"
                  min={1}
                  max={5}
                  value={scoreMargin}
                  onChange={(e) => setScoreMargin(Number(e.target.value))}
                  className="mt-1 w-full accent-blue-500"
                />
              </div>
              <div>
                <label htmlFor="ev-rea" className="flex justify-between text-[11px] text-slate-300">
                  <span>Distribution Access</span>
                  <span className="font-mono">{scoreReach}/5</span>
                </label>
                <input
                  id="ev-rea"
                  type="range"
                  min={1}
                  max={5}
                  value={scoreReach}
                  onChange={(e) => setScoreReach(Number(e.target.value))}
                  className="mt-1 w-full accent-blue-500"
                />
              </div>
              <div>
                <label htmlFor="ev-moa" className="flex justify-between text-[11px] text-slate-300">
                  <span>Defensibility</span>
                  <span className="font-mono">{scoreMoat}/5</span>
                </label>
                <input
                  id="ev-moa"
                  type="range"
                  min={1}
                  max={5}
                  value={scoreMoat}
                  onChange={(e) => setScoreMoat(Number(e.target.value))}
                  className="mt-1 w-full accent-blue-500"
                />
              </div>
            </div>

            <div className="rounded-lg border border-slate-800 bg-[#0B111E] p-3.5 flex items-center justify-between">
              <div>
                <p className="text-xs text-slate-400">Feasibility Readiness</p>
                <p className="text-xs text-slate-200">
                  {evalWeightedScore >= 75
                    ? 'Strong early fundamentals — run 10 customer interviews this week.'
                    : 'Refine problem urgency or distribution channel before building.'}
                </p>
              </div>
              <span className="font-mono text-xl font-bold text-blue-400 tabular-nums">{evalWeightedScore}%</span>
            </div>
          </div>
        </div>
      </section>

      {/* Entrepreneurship Lessons */}
      <section className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {entLessons.map((lesson) => {
          const done = user.progress.completedLessonIds.includes(lesson.id);
          return (
            <div key={lesson.id} className="rounded-xl border border-slate-800 bg-[#11192B] p-5">
              <p className="text-xs text-slate-400">
                {lesson.level} · {lesson.durationMinutes} min · +{lesson.xpReward} XP
              </p>
              <h3 className="mt-1.5 font-display text-lg font-semibold text-white">{lesson.title}</h3>
              <p className="mt-2 text-xs leading-relaxed text-slate-300">{lesson.summary}</p>
              <p className="mt-3 text-xs text-slate-400">Case Study: {lesson.realWorldExample}</p>
              <div className="mt-4">
                <button
                  type="button"
                  onClick={() => onCompleteLesson(lesson.id, 100)}
                  className={`rounded-lg px-4 py-2 text-xs font-medium ${
                    done
                      ? 'border border-emerald-500/40 bg-emerald-950/30 text-emerald-300'
                      : 'bg-blue-600 text-white hover:bg-blue-500'
                  }`}
                >
                  {done ? 'Completed' : `Mark Lesson Complete (+${lesson.xpReward} XP)`}
                </button>
              </div>
            </div>
          );
        })}
      </section>
    </div>
  );
}
