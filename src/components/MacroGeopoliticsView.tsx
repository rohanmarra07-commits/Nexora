import { useState } from 'react';
import { ExternalLink, Globe2, ShieldCheck } from 'lucide-react';
import { MACRO_INDICATORS } from '../data/marketsAndMacro';
import { MacroArticle } from '../types/nexora';

interface MacroGeopoliticsViewProps {
  articles: MacroArticle[];
}

export function MacroGeopoliticsView({ articles }: MacroGeopoliticsViewProps) {
  const [categoryFilter, setCategoryFilter] = useState<string>('All');
  const [selectedId, setSelectedId] = useState<string>(articles[0]?.id ?? '');
  const [analysisTab, setAnalysisTab] = useState<'facts' | 'experts' | 'scenarios'>('facts');

  const categories = ['All', 'Monetary Policy', 'Global Trade', 'Geopolitics', 'Energy Markets'];
  const filtered = articles.filter((a) => (categoryFilter === 'All' ? true : a.category === categoryFilter));
  const activeArticle = filtered.find((a) => a.id === selectedId) || filtered[0] || articles[0];

  return (
    <div className="space-y-8">
      <div className="border-b border-slate-800 pb-6">
        <p className="text-xs font-medium text-blue-400">Module 06 · Global Economics &amp; Geopolitics</p>
        <h1 className="mt-1 font-display text-2xl font-bold text-white sm:text-3xl">
          Current Affairs, Macro &amp; Geopolitics Intelligence
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          Understand how central banks, maritime chokepoints, energy grids, and trade policies shape markets and businesses.
        </p>
      </div>

      {/* Macro Economic Indicators Strip */}
      <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {MACRO_INDICATORS.map((ind) => (
          <div key={ind.label} className="rounded-xl border border-slate-800 bg-[#11192B] p-4">
            <p className="text-[11px] text-slate-400">{ind.label}</p>
            <p className="mt-1 font-mono text-lg font-semibold text-white tabular-nums">{ind.value}</p>
            <p className="mt-1 text-[11px] text-slate-400">{ind.note}</p>
          </div>
        ))}
      </section>

      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-1.5 rounded-lg border border-slate-800 bg-[#11192B] p-1 w-fit">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategoryFilter(cat)}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
              categoryFilter === cat ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Brief List */}
        <aside className="space-y-3 lg:col-span-4">
          {filtered.map((art) => (
            <button
              key={art.id}
              type="button"
              onClick={() => setSelectedId(art.id)}
              className={`w-full rounded-xl border p-4 text-left transition-colors ${
                activeArticle?.id === art.id
                  ? 'border-blue-500 bg-[#15223B]'
                  : 'border-slate-800 bg-[#11192B] hover:border-slate-700'
              }`}
            >
              <p className="text-[11px] text-slate-400">
                {art.category} · {art.publishedAt} · {art.readTimeMinutes} min
              </p>
              <h2 className="mt-1.5 font-display text-sm font-semibold text-white">{art.title}</h2>
              <p className="mt-1 text-xs text-slate-400">Source: {art.sourceName}</p>
            </button>
          ))}
        </aside>

        {/* 6-Part Structured Intelligence Reader */}
        {activeArticle && (
          <article className="space-y-6 rounded-xl border border-slate-800 bg-[#11192B] p-6 lg:col-span-8">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-800 pb-5">
              <div>
                <p className="text-xs text-blue-400">
                  {activeArticle.category} · Published {activeArticle.publishedAt} · {activeArticle.sourceName}
                </p>
                <h2 className="mt-1.5 font-display text-2xl font-bold text-white">{activeArticle.title}</h2>
              </div>
              <a
                href={activeArticle.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-[#0B111E] px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-blue-500"
              >
                <Globe2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Verify Source</span>
                <ExternalLink className="h-3 w-3" aria-hidden="true" />
              </a>
            </div>

            {/* Required 6 Questions Breakdown */}
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="rounded-lg border border-slate-800 bg-[#0B111E] p-4">
                <p className="text-xs font-semibold text-blue-400">01. What Happened?</p>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-200">{activeArticle.whatHappened}</p>
              </div>
              <div className="rounded-lg border border-slate-800 bg-[#0B111E] p-4">
                <p className="text-xs font-semibold text-blue-400">02. Why Did It Happen?</p>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-200">{activeArticle.whyItHappened}</p>
              </div>
              <div className="rounded-lg border border-slate-800 bg-[#0B111E] p-4">
                <p className="text-xs font-semibold text-blue-400">03. Regions &amp; Industries Affected</p>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-200">
                  {activeArticle.affectedRegionsAndSectors}
                </p>
              </div>
              <div className="rounded-lg border border-slate-800 bg-[#0B111E] p-4">
                <p className="text-xs font-semibold text-blue-400">04. Economic Consequences</p>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-200">{activeArticle.economicConsequences}</p>
              </div>
              <div className="rounded-lg border border-slate-800 bg-[#0B111E] p-4">
                <p className="text-xs font-semibold text-blue-400">05. Business &amp; Financial Market Influence</p>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-200">
                  {activeArticle.marketAndBusinessImpact}
                </p>
              </div>
              <div className="rounded-lg border border-emerald-500/30 bg-emerald-950/20 p-4">
                <p className="text-xs font-semibold text-emerald-400">06. Key Learner Takeaway</p>
                <p className="mt-1.5 text-xs leading-relaxed text-emerald-100">{activeArticle.learnerTakeaway}</p>
              </div>
            </div>

            {/* Explicit Separation: Verified Facts vs Expert Opinions vs Possible Scenarios */}
            <div className="rounded-lg border border-slate-800 bg-[#0B111E] p-5">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
                <div className="flex items-center gap-2 text-xs text-slate-300">
                  <ShieldCheck className="h-4 w-4 text-emerald-400" aria-hidden="true" />
                  <span>Evidence Separation (Facts vs. Opinions vs. Scenarios — Never Guaranteed Predictions)</span>
                </div>
                <div className="flex gap-1">
                  {[
                    { id: 'facts', label: 'Verified Facts' },
                    { id: 'experts', label: 'Expert Opinions' },
                    { id: 'scenarios', label: 'Possible Scenarios' },
                  ].map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setAnalysisTab(t.id as typeof analysisTab)}
                      className={`rounded px-2.5 py-1 text-xs font-medium ${
                        analysisTab === t.id ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
              </div>

              <ul className="mt-3 space-y-2 text-xs leading-relaxed text-slate-200">
                {(analysisTab === 'facts'
                  ? activeArticle.verifiedFacts
                  : analysisTab === 'experts'
                  ? activeArticle.expertPerspectives
                  : activeArticle.possibleScenarios
                ).map((line, i) => (
                  <li key={i} className="flex gap-2">
                    <span className="font-mono text-slate-500">•</span>
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
            </div>
          </article>
        )}
      </div>
    </div>
  );
}
