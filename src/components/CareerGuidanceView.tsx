import { useMemo, useState } from 'react';
import { Briefcase, CheckCircle2, Compass, Download, FileText, Sparkles } from 'lucide-react';
import { downloadCareerGuidePdf } from '../api/client';
import { CareerGuide, UserProfile } from '../types/nexora';

interface CareerGuidanceViewProps {
  user: UserProfile;
  careerGuides: CareerGuide[];
  onNavigateModule: (tab: string) => void;
  onOpenMentor: () => void;
}

const DOMAINS: Array<'All' | CareerGuide['domain']> = [
  'All',
  'Finance & Markets',
  'Technology & AI',
  'Entrepreneurship & Product',
  'Economics & Policy',
];

function mapModuleTitleToTab(moduleLabel: string): string {
  const lower = moduleLabel.toLowerCase();
  if (lower.includes('paper trading')) return 'paper-trading';
  if (lower.includes('stock market')) return 'stock-market';
  if (lower.includes('entrepreneurship')) return 'entrepreneurship';
  if (lower.includes('tech')) return 'tech-lab';
  if (lower.includes('macro') || lower.includes('geopolitics') || lower.includes('current affairs')) {
    return 'macro-geopolitics';
  }
  if (lower.includes('real-world')) return 'real-world-skills';
  return 'financial-literacy';
}

export function CareerGuidanceView({
  user,
  careerGuides,
  onNavigateModule,
  onOpenMentor,
}: CareerGuidanceViewProps) {
  const [domainFilter, setDomainFilter] = useState<'All' | CareerGuide['domain']>('All');
  const [selectedId, setSelectedId] = useState<string>(careerGuides[0]?.id ?? '');
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [downloadStatus, setDownloadStatus] = useState<string | null>(null);
  const [downloadError, setDownloadError] = useState<string | null>(null);

  // Career Path Matcher Quiz state
  const [interest, setInterest] = useState<'markets' | 'software' | 'ventures' | 'policy'>('markets');
  const [workStyle, setWorkStyle] = useState<'numbers' | 'building' | 'independent' | 'writing'>('numbers');
  const [goalType, setGoalType] = useState<'corporate' | 'startup' | 'freelance'>('corporate');

  const rankedMatches = useMemo(() => {
    const scores: Record<string, number> = {};
    for (const g of careerGuides) {
      let s = 0;
      if (interest === 'markets' && g.domain === 'Finance & Markets') s += 4;
      if (interest === 'software' && g.domain === 'Technology & AI') s += 4;
      if (interest === 'ventures' && g.domain === 'Entrepreneurship & Product') s += 4;
      if (interest === 'policy' && g.domain === 'Economics & Policy') s += 4;

      if (workStyle === 'numbers' && (g.id === 'quant-investment-banking' || g.id === 'corporate-finance-ca')) s += 3;
      if (workStyle === 'building' && (g.id === 'fintech-ai-engineering' || g.id === 'startup-founder-pm')) s += 3;
      if (workStyle === 'independent' && g.id === 'digital-freelance-saas') s += 3;
      if (workStyle === 'writing' && g.id === 'macro-policy-research') s += 3;

      if (goalType === 'startup' && (g.id === 'startup-founder-pm' || g.id === 'fintech-ai-engineering')) s += 2;
      if (goalType === 'freelance' && g.id === 'digital-freelance-saas') s += 2;
      if (goalType === 'corporate' && (g.id === 'quant-investment-banking' || g.id === 'corporate-finance-ca')) s += 2;

      scores[g.id] = s;
    }
    return [...careerGuides].sort((a, b) => (scores[b.id] ?? 0) - (scores[a.id] ?? 0));
  }, [careerGuides, interest, workStyle, goalType]);

  const topMatch = rankedMatches[0] ?? careerGuides[0];

  const filteredGuides = useMemo(() => {
    if (domainFilter === 'All') return careerGuides;
    return careerGuides.filter((g) => g.domain === domainFilter);
  }, [careerGuides, domainFilter]);

  const activeGuide =
    careerGuides.find((g) => g.id === selectedId) ?? filteredGuides[0] ?? careerGuides[0];

  async function handleDownloadPdf(guide: CareerGuide) {
    setDownloadError(null);
    setDownloadStatus(null);
    setDownloadingId(guide.id);
    try {
      await downloadCareerGuidePdf(guide.id, guide.slug);
      setDownloadStatus(`Downloaded personalized dossier: NEXORA-${guide.slug}.pdf`);
    } catch (err: unknown) {
      setDownloadError(err instanceof Error ? err.message : 'PDF download failed.');
    } finally {
      setDownloadingId(null);
    }
  }

  if (!activeGuide) {
    return (
      <div className="rounded-xl border border-slate-800 bg-[#11192B] p-8 text-center text-sm text-slate-400">
        Career guidance dossiers are loading...
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-800 pb-6">
        <div>
          <p className="text-xs font-medium text-blue-400">
            Personalized for {user.name.split(' ')[0]} · {careerGuides.length} Downloadable Multi-Page PDF Dossiers
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold text-white sm:text-3xl">
            Career Options &amp; PDF Roadmaps
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-slate-400">
            Explore real-world finance, technology, startup, and policy careers. Download formatted PDF guides tailored to your NEXORA progress.
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenMentor}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-[#11192B] px-4 py-2.5 text-xs font-medium text-slate-200 hover:border-blue-500 hover:text-white whitespace-nowrap shrink-0"
        >
          <Sparkles className="h-3.5 w-3.5 text-blue-400" aria-hidden="true" />
          <span>Discuss Paths with Mentor</span>
        </button>
      </div>

      {/* Career Path Matcher Quiz */}
      <section className="rounded-xl border border-slate-800 bg-[#11192B] p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Compass className="h-4 w-4 text-blue-400" aria-hidden="true" />
            <h2 className="font-display text-lg font-semibold text-white">Career Path Matcher</h2>
          </div>
          {topMatch && (
            <button
              type="button"
              onClick={() => {
                setDomainFilter('All');
                setSelectedId(topMatch.id);
              }}
              className="text-xs font-medium text-emerald-400 hover:text-emerald-300"
            >
              Best Match: {topMatch.title} →
            </button>
          )}
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
          <div>
            <label htmlFor="quiz-interest" className="block text-xs font-medium text-slate-300">
              1. Which subject energizes you most?
            </label>
            <select
              id="quiz-interest"
              value={interest}
              onChange={(e) => setInterest(e.target.value as typeof interest)}
              className="mt-1.5 w-full rounded-lg border border-slate-700 bg-[#0B111E] px-3 py-2 text-xs text-white focus:border-blue-500 focus:outline-none"
            >
              <option value="markets">Stocks, Valuation &amp; Capital Markets</option>
              <option value="software">Software, AI &amp; Digital Products</option>
              <option value="ventures">Startups, Strategy &amp; Product Launches</option>
              <option value="policy">Macroeconomics, Geopolitics &amp; Research</option>
            </select>
          </div>

          <div>
            <label htmlFor="quiz-style" className="block text-xs font-medium text-slate-300">
              2. Preferred daily problem-solving mode?
            </label>
            <select
              id="quiz-style"
              value={workStyle}
              onChange={(e) => setWorkStyle(e.target.value as typeof workStyle)}
              className="mt-1.5 w-full rounded-lg border border-slate-700 bg-[#0B111E] px-3 py-2 text-xs text-white focus:border-blue-500 focus:outline-none"
            >
              <option value="numbers">Financial Models, Statements &amp; Ratios</option>
              <option value="building">Shipping Apps, Prototypes &amp; MVPs</option>
              <option value="independent">Client Outcomes &amp; Independent Retainers</option>
              <option value="writing">Data Storytelling &amp; Policy Briefings</option>
            </select>
          </div>

          <div>
            <label htmlFor="quiz-goal" className="block text-xs font-medium text-slate-300">
              3. Preferred career environment?
            </label>
            <select
              id="quiz-goal"
              value={goalType}
              onChange={(e) => setGoalType(e.target.value as typeof goalType)}
              className="mt-1.5 w-full rounded-lg border border-slate-700 bg-[#0B111E] px-3 py-2 text-xs text-white focus:border-blue-500 focus:outline-none"
            >
              <option value="corporate">Institutional Firms, Banks &amp; Corporates</option>
              <option value="startup">High-Growth Startups &amp; Tech Teams</option>
              <option value="freelance">Solo Studio, Consulting or Micro-SaaS</option>
            </select>
          </div>
        </div>

        {topMatch && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-4 rounded-lg border border-emerald-500/30 bg-emerald-950/20 px-4 py-3">
            <div>
              <p className="text-[11px] font-medium text-emerald-400">
                Top Recommended Track · {topMatch.domain}
              </p>
              <p className="mt-0.5 text-sm font-semibold text-white">{topMatch.title}</p>
              <p className="text-xs text-slate-300">{topMatch.compensationRangeInr}</p>
            </div>
            <div className="flex flex-wrap gap-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  setDomainFilter('All');
                  setSelectedId(topMatch.id);
                }}
                className="rounded-lg border border-slate-700 bg-[#0B111E] px-3.5 py-2 text-xs font-medium text-slate-200 hover:border-slate-500 hover:text-white whitespace-nowrap"
              >
                Inspect Roadmap
              </button>
              <button
                type="button"
                disabled={downloadingId === topMatch.id}
                onClick={() => handleDownloadPdf(topMatch)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-500 disabled:opacity-60 whitespace-nowrap"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{downloadingId === topMatch.id ? 'Generating PDF...' : 'Download Top Match PDF'}</span>
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Status Banners */}
      {downloadStatus && (
        <div className="flex items-center gap-2.5 rounded-lg border border-emerald-500/40 bg-emerald-950/30 px-4 py-3 text-xs text-emerald-200">
          <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" aria-hidden="true" />
          <span>{downloadStatus}</span>
        </div>
      )}
      {downloadError && (
        <div className="rounded-lg border border-red-500/40 bg-red-950/40 px-4 py-3 text-xs text-red-200">
          {downloadError}
        </div>
      )}

      {/* Domain Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        {DOMAINS.map((domain) => {
          const active = domainFilter === domain;
          return (
            <button
              key={domain}
              type="button"
              onClick={() => {
                setDomainFilter(domain);
                const nextList = domain === 'All' ? careerGuides : careerGuides.filter((g) => g.domain === domain);
                if (nextList.length > 0 && !nextList.some((g) => g.id === selectedId)) {
                  setSelectedId(nextList[0].id);
                }
              }}
              className={`rounded-lg border px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                active
                  ? 'border-blue-500 bg-blue-600 text-white'
                  : 'border-slate-800 bg-[#11192B] text-slate-300 hover:border-slate-700 hover:text-white'
              }`}
            >
              {domain}
            </button>
          );
        })}
      </div>

      {/* Master-Detail Career Explorer */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left List */}
        <div className="space-y-3 lg:col-span-5">
          {filteredGuides.map((guide) => {
            const selected = guide.id === activeGuide.id;
            const isTopMatch = guide.id === topMatch?.id;
            return (
              <div
                key={guide.id}
                className={`rounded-xl border p-4 transition-colors ${
                  selected
                    ? 'border-blue-500 bg-[#11192B]'
                    : 'border-slate-800 bg-[#11192B]/70 hover:border-slate-700'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedId(guide.id)}
                    className="flex-1 text-left"
                  >
                    <p className="text-[11px] font-medium text-blue-400">
                      {guide.domain}
                      {isTopMatch ? ' · Quiz Top Match' : ''}
                    </p>
                    <h3 className="mt-1 font-display text-sm font-semibold text-white">{guide.title}</h3>
                    <p className="mt-1 text-xs text-slate-400 line-clamp-2">{guide.subtitle}</p>
                    <p className="mt-2 font-mono text-[11px] text-emerald-400">{guide.compensationRangeInr}</p>
                  </button>
                </div>

                <div className="mt-3 flex items-center justify-between gap-2 border-t border-slate-800/80 pt-3">
                  <button
                    type="button"
                    onClick={() => setSelectedId(guide.id)}
                    className="text-xs font-medium text-slate-300 hover:text-white"
                  >
                    {selected ? 'Viewing Dossier' : 'View Details'}
                  </button>
                  <button
                    type="button"
                    disabled={downloadingId === guide.id}
                    onClick={() => handleDownloadPdf(guide)}
                    className="inline-flex items-center gap-1.5 rounded-md border border-slate-700 bg-[#0B111E] px-2.5 py-1.5 text-[11px] font-medium text-slate-200 hover:border-blue-500 hover:text-white disabled:opacity-50 whitespace-nowrap"
                  >
                    <FileText className="h-3 w-3 text-blue-400" aria-hidden="true" />
                    <span>{downloadingId === guide.id ? 'Downloading...' : 'PDF Guide'}</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Right Detail Dossier */}
        <article className="space-y-6 rounded-xl border border-slate-800 bg-[#11192B] p-6 lg:col-span-7">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-800 pb-5">
            <div className="min-w-0 flex-1">
              <p className="text-xs font-medium text-blue-400">
                {activeGuide.domain} · Career Option Dossier
              </p>
              <h2 className="mt-1 font-display text-xl font-bold text-white sm:text-2xl">
                {activeGuide.title}
              </h2>
              <p className="mt-1.5 text-sm text-slate-300">{activeGuide.subtitle}</p>
            </div>
            <button
              type="button"
              disabled={downloadingId === activeGuide.id}
              onClick={() => handleDownloadPdf(activeGuide)}
              className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-blue-500 disabled:opacity-60 whitespace-nowrap shrink-0"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{downloadingId === activeGuide.id ? 'Generating PDF...' : 'Download Career PDF'}</span>
            </button>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">Role Overview</h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-200">{activeGuide.summary}</p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded-lg border border-slate-800 bg-[#0B111E] p-4">
              <div className="flex items-center gap-2 text-xs font-semibold text-white">
                <Briefcase className="h-3.5 w-3.5 text-blue-400" aria-hidden="true" />
                <span>Target Entry Roles</span>
              </div>
              <ul className="mt-2.5 space-y-1.5 text-xs text-slate-300">
                {activeGuide.entryRoles.map((role) => (
                  <li key={role}>• {role}</li>
                ))}
              </ul>
            </div>

            <div className="rounded-lg border border-slate-800 bg-[#0B111E] p-4">
              <p className="text-xs font-semibold text-white">Compensation Benchmarks</p>
              <p className="mt-2 font-mono text-sm font-semibold text-emerald-400">
                {activeGuide.compensationRangeInr}
              </p>
              <p className="mt-2 text-[11px] leading-relaxed text-slate-400">
                Day in the life: {activeGuide.dayInTheLife}
              </p>
            </div>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">Core Skills Stack</h3>
            <ul className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
              {activeGuide.coreSkills.map((skill) => (
                <li
                  key={skill}
                  className="rounded-lg border border-slate-800 bg-[#0B111E] px-3 py-2 text-xs text-slate-200"
                >
                  {skill}
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              90-Day Actionable Roadmap (Included in PDF)
            </h3>
            <div className="mt-3 space-y-3">
              {activeGuide.ninetyDayRoadmap.map((step) => (
                <div key={step.phase} className="rounded-lg border border-slate-800 bg-[#0B111E] p-4">
                  <p className="text-xs font-semibold text-blue-400">
                    {step.phase} · {step.focus}
                  </p>
                  <ul className="mt-2 space-y-1.5 text-xs text-slate-300">
                    {step.actions.map((act) => (
                      <li key={act}>• {act}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded-lg border border-slate-800 bg-[#0B111E] p-4">
              <h3 className="text-xs font-semibold text-white">Interview &amp; Portfolio Tips</h3>
              <ul className="mt-2 space-y-1.5 text-xs text-slate-300">
                {activeGuide.interviewTips.map((tip) => (
                  <li key={tip}>• {tip}</li>
                ))}
              </ul>
            </div>

            <div className="rounded-lg border border-slate-800 bg-[#0B111E] p-4">
              <h3 className="text-xs font-semibold text-white">Practice in NEXORA Modules</h3>
              <div className="mt-2.5 space-y-2">
                {activeGuide.recommendedNexoraModules.map((mod) => (
                  <button
                    key={mod}
                    type="button"
                    onClick={() => onNavigateModule(mapModuleTitleToTab(mod))}
                    className="flex w-full items-center justify-between rounded-md border border-slate-800 bg-[#11192B] px-3 py-2 text-left text-xs text-slate-200 hover:border-blue-500 hover:text-white"
                  >
                    <span className="truncate">{mod}</span>
                    <span className="ml-2 text-blue-400 shrink-0">Open →</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </article>
      </div>
    </div>
  );
}
