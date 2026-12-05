import { useState } from 'react';
import { CheckSquare, Code2, ExternalLink, FolderGit2 } from 'lucide-react';
import { apiRequest } from '../api/client';
import { TechPortfolioProject, UserProfile } from '../types/nexora';

interface TechLabViewProps {
  user: UserProfile;
  projects: TechPortfolioProject[];
  onProjectsUpdated: (user: UserProfile, projects: TechPortfolioProject[]) => void;
}

const TECH_TRACKS = [
  {
    name: 'Website & Full-Stack Engineering',
    skills: 'HTML/CSS · TypeScript · React · REST APIs',
    outcome: 'Ship responsive web applications with clean auth & persistent state.',
  },
  {
    name: 'AI & Workflow Automation',
    skills: 'Prompt Engineering · Structured JSON · Webhooks · API Integrations',
    outcome: 'Automate repetitive business workflows and launch lightweight SaaS tools.',
  },
  {
    name: 'UI/UX & No-Code Prototyping',
    skills: 'Design Systems · User Flows · No-Code Databases · Landing Pages',
    outcome: 'Validate startup MVPs in 48 hours without waiting months.',
  },
  {
    name: 'Freelancing & Micro-SaaS Monetization',
    skills: 'Portfolio Positioning · Scoped Proposals · Recurring Billing · SEO',
    outcome: 'Convert digital skills into paid client retainers or recurring products.',
  },
];

const BUILD_MILESTONES = [
  'Define single user problem & 3-screen wireframe',
  'Build core interactive frontend & data model',
  'Test edge cases, responsive mobile layout & accessibility',
  'Deploy live link & write clear README case study',
];

export function TechLabView({ user, projects, onProjectsUpdated }: TechLabViewProps) {
  const [title, setTitle] = useState('');
  const [track, setTrack] = useState('Website Development');
  const [description, setDescription] = useState('');
  const [stackInput, setStackInput] = useState('React, TypeScript, Tailwind CSS');
  const [repoUrl, setRepoUrl] = useState('');
  const [checkedMilestones, setCheckedMilestones] = useState<number[]>([0, 1]);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  function toggleMilestone(idx: number) {
    setCheckedMilestones((prev) => (prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx]));
  }

  async function handlePublishProject(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setNotice(null);
    try {
      const stack = stackInput
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      const res = await apiRequest<{ user: UserProfile; techProjects: TechPortfolioProject[] }>('/api/tech/projects', {
        method: 'POST',
        body: JSON.stringify({
          title,
          track,
          description,
          stack,
          liveOrRepoUrl: repoUrl,
          milestonesCompleted: checkedMilestones.length,
          totalMilestones: BUILD_MILESTONES.length,
        }),
      });
      onProjectsUpdated(res.user, res.techProjects);
      setTitle('');
      setDescription('');
      setRepoUrl('');
      setNotice('Project published to the NEXORA Digital Portfolio (+80 XP)!');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unable to publish project.');
    }
  }

  return (
    <div className="space-y-8">
      <div className="border-b border-slate-800 pb-6">
        <p className="text-xs font-medium text-blue-400">Module 05 · Digital Creation</p>
        <h1 className="mt-1 font-display text-2xl font-bold text-white sm:text-3xl">
          Technology &amp; Digital Creation Lab
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          Master software engineering, AI automation, UI/UX, and SaaS monetization—and ship live portfolio assets.
        </p>
      </div>

      {/* Learning Tracks Grid */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {TECH_TRACKS.map((t) => (
          <div key={t.name} className="rounded-xl border border-slate-800 bg-[#11192B] p-5">
            <Code2 className="h-5 w-5 text-blue-400" aria-hidden="true" />
            <h2 className="mt-3 font-display text-sm font-semibold text-white">{t.name}</h2>
            <p className="mt-1.5 text-[11px] text-blue-300">{t.skills}</p>
            <p className="mt-2 text-xs leading-relaxed text-slate-400">{t.outcome}</p>
          </div>
        ))}
      </section>

      {/* Interactive Project Builder & Portfolio Submission */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <form
          onSubmit={handlePublishProject}
          className="space-y-4 rounded-xl border border-slate-800 bg-[#11192B] p-6 lg:col-span-5"
        >
          <div className="flex items-center gap-2 text-blue-400">
            <FolderGit2 className="h-4 w-4" aria-hidden="true" />
            <h2 className="font-display text-lg font-semibold text-white">Ship &amp; Publish Digital Project</h2>
          </div>

          {error && (
            <div className="rounded-lg border border-red-500/40 bg-red-950/40 p-3 text-xs text-red-200">{error}</div>
          )}
          {notice && (
            <div className="rounded-lg border border-emerald-500/40 bg-emerald-950/30 p-3 text-xs text-emerald-200">
              {notice}
            </div>
          )}

          <div>
            <label htmlFor="tech-title" className="block text-xs text-slate-300">
              Project Name
            </label>
            <input
              id="tech-title"
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., PocketBudget AI Expense Analyzer"
              className="mt-1 w-full rounded-lg border border-slate-700 bg-[#0B111E] px-3 py-2 text-xs text-white"
            />
          </div>

          <div>
            <label htmlFor="tech-track" className="block text-xs text-slate-300">
              Creation Track
            </label>
            <select
              id="tech-track"
              value={track}
              onChange={(e) => setTrack(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-700 bg-[#0B111E] px-3 py-2 text-xs text-white"
            >
              <option value="Website Development">Website Development</option>
              <option value="App Development">App Development</option>
              <option value="Artificial Intelligence">Artificial Intelligence</option>
              <option value="Automation & No-Code">Automation &amp; No-Code</option>
              <option value="UI/UX & SaaS">UI/UX &amp; SaaS Product</option>
            </select>
          </div>

          <div>
            <label htmlFor="tech-desc" className="block text-xs text-slate-300">
              Problem Solved &amp; Architecture
            </label>
            <textarea
              id="tech-desc"
              rows={2}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe who uses it and what outcome it creates..."
              className="mt-1 w-full rounded-lg border border-slate-700 bg-[#0B111E] px-3 py-2 text-xs text-white"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="tech-stack" className="block text-xs text-slate-300">
                Tech Stack (Comma-separated)
              </label>
              <input
                id="tech-stack"
                type="text"
                value={stackInput}
                onChange={(e) => setStackInput(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-700 bg-[#0B111E] px-3 py-2 text-xs text-white"
              />
            </div>
            <div>
              <label htmlFor="tech-url" className="block text-xs text-slate-300">
                Demo or GitHub URL (Optional)
              </label>
              <input
                id="tech-url"
                type="url"
                value={repoUrl}
                onChange={(e) => setRepoUrl(e.target.value)}
                placeholder="https://..."
                className="mt-1 w-full rounded-lg border border-slate-700 bg-[#0B111E] px-3 py-2 text-xs text-white"
              />
            </div>
          </div>

          <div>
            <p className="text-xs font-medium text-slate-300">MVP Build Checklist</p>
            <div className="mt-2 space-y-1.5">
              {BUILD_MILESTONES.map((ms, idx) => (
                <label key={ms} className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={checkedMilestones.includes(idx)}
                    onChange={() => toggleMilestone(idx)}
                    className="accent-blue-500"
                  />
                  <span>{ms}</span>
                </label>
              ))}
            </div>
          </div>

          <button
            type="submit"
            className="w-full rounded-lg bg-blue-600 py-2.5 text-xs font-semibold text-white hover:bg-blue-500"
          >
            Publish to Portfolio (+80 XP)
          </button>
        </form>

        {/* Community Portfolio Showcase */}
        <div className="space-y-4 rounded-xl border border-slate-800 bg-[#11192B] p-6 lg:col-span-7">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-lg font-semibold text-white">Builder Project Portfolio</h2>
              <p className="text-xs text-slate-400">
                {projects.length} shipped digital builds · Verified milestones &amp; stack
              </p>
            </div>
            <span className="font-mono text-xs text-blue-400 tabular-nums">
              Your Projects: {user.techProjects.length}
            </span>
          </div>

          <div className="space-y-3">
            {projects.map((proj) => (
              <article key={proj.id} className="rounded-lg border border-slate-800 bg-[#0B111E] p-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="text-xs text-slate-400">
                      {proj.track} · Built by {proj.authorName} · {proj.createdAt.slice(0, 10)}
                    </p>
                    <h3 className="mt-1 font-display text-base font-semibold text-white">{proj.title}</h3>
                  </div>
                  <div className="flex items-center gap-1.5 font-mono text-xs text-emerald-400">
                    <CheckSquare className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>
                      {proj.milestonesCompleted}/{proj.totalMilestones} Milestones
                    </span>
                  </div>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-slate-300">{proj.description}</p>
                <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                  <p className="font-mono text-[11px] text-slate-400">{proj.stack.join(' · ')}</p>
                  {proj.liveOrRepoUrl && (
                    <a
                      href={proj.liveOrRepoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-medium text-blue-400 hover:text-blue-300"
                    >
                      <span>Inspect Build</span>
                      <ExternalLink className="h-3 w-3" aria-hidden="true" />
                    </a>
                  )}
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
