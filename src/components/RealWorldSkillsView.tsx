import { useState } from 'react';
import { Briefcase, MessageSquare, Sparkles } from 'lucide-react';
import { Lesson, UserProfile } from '../types/nexora';

interface RealWorldSkillsViewProps {
  user: UserProfile;
  lessons: Lesson[];
  onCompleteLesson: (lessonId: string, quizScore: number) => Promise<void>;
}

const SCENARIO_DRILLS = [
  {
    id: 'neg-freelance',
    title: 'Client Asks for a 35% Discount on Your Web Design Quote',
    prompt:
      'You quoted ₹32,000 for a 5-page business site + booking setup. The client replies: "Our budget is ₹20,000—can you do the exact same work for ₹20,000?"',
    options: [
      {
        label: 'Immediately drop price to ₹20,000 so you do not lose the deal.',
        outcome:
          'Weak Leverage: Cutting price with zero scope adjustment signals your initial quote was arbitrary and destroys hourly profitability.',
        score: 'Low Leverage',
      },
      {
        label: 'Refuse flatly without offering an alternative option.',
        outcome:
          'Missed Opportunity: You protected your rate, but a collaborative scope option could have closed a profitable Phase 1.',
        score: 'Neutral',
      },
      {
        label:
          'Anchor to value and adjust scope: "For ₹20,000, we can ship Phase 1 (Core 3-Page Site + Contact Flow) in 7 days, and add booking automation in Phase 2."',
        outcome:
          'High Leverage: You defend your hourly rate, respect the client’s budget constraint, and keep expansion open.',
        score: 'Optimal Strategy',
      },
    ],
  },
  {
    id: 'neg-scope',
    title: 'Mid-Project Scope Creep During Internship or Freelance Work',
    prompt:
      'Halfway through building an analytics dashboard, the stakeholder asks for three extra admin export reports not in the original brief.',
    options: [
      {
        label: 'Say "No problem" and work weekends silently to finish everything free.',
        outcome: 'Burnout Risk: Unbounded scope teaches stakeholders that deadlines and labor have zero boundaries.',
        score: 'Low Leverage',
      },
      {
        label:
          'Acknowledge enthusiastically, log the 3 reports as a separate Phase 2 milestone, and confirm timeline/fee trade-offs in writing.',
        outcome:
          'Optimal Strategy: Calm, constructive, and protects project delivery quality while setting professional boundaries.',
        score: 'Optimal Strategy',
      },
    ],
  },
];

export function RealWorldSkillsView({ user, lessons, onCompleteLesson }: RealWorldSkillsViewProps) {
  const skillLessons = lessons.filter((l) => l.category === 'real-world-skills');
  const [activeDrillIdx, setActiveDrillIdx] = useState(0);
  const [selectedChoiceIdx, setSelectedChoiceIdx] = useState<number | null>(null);

  // Resume Impact Bullet Transformer
  const [rawTask, setRawTask] = useState('Managed social media and helped organize college finance club');
  const [metricValue, setMetricValue] = useState('grew attendance from 40 to 190 students');
  const [actionVerb, setActionVerb] = useState('Led');

  const drill = SCENARIO_DRILLS[activeDrillIdx];

  return (
    <div className="space-y-8">
      <div className="border-b border-slate-800 pb-6">
        <p className="text-xs font-medium text-blue-400">Module 07 · Communication, Negotiation &amp; Career</p>
        <h1 className="mt-1 font-display text-2xl font-bold text-white sm:text-3xl">Real-World Skills Academy</h1>
        <p className="mt-1 text-sm text-slate-400">
          Practice negotiation leverage, client communication, critical thinking, resume impact writing, and interview clarity.
        </p>
      </div>

      {/* Interactive Negotiation Simulator & Resume Builder */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="rounded-xl border border-slate-800 bg-[#11192B] p-6 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-blue-400">
              <MessageSquare className="h-4 w-4" aria-hidden="true" />
              <h2 className="font-display text-lg font-semibold text-white">Negotiation &amp; Workplace Scenario Lab</h2>
            </div>
            <div className="flex gap-1.5">
              {SCENARIO_DRILLS.map((d, i) => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => {
                    setActiveDrillIdx(i);
                    setSelectedChoiceIdx(null);
                  }}
                  className={`rounded-md px-2.5 py-1 text-xs font-medium ${
                    activeDrillIdx === i ? 'bg-blue-600 text-white' : 'bg-[#0B111E] text-slate-400'
                  }`}
                >
                  Scenario 0{i + 1}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-4 rounded-lg border border-slate-800 bg-[#0B111E] p-4">
            <h3 className="text-sm font-semibold text-white">{drill.title}</h3>
            <p className="mt-2 text-xs leading-relaxed text-slate-300">{drill.prompt}</p>
          </div>

          <div className="mt-4 space-y-2.5">
            {drill.options.map((opt, idx) => {
              const picked = selectedChoiceIdx === idx;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setSelectedChoiceIdx(idx)}
                  className={`w-full rounded-lg border p-3.5 text-left text-xs transition-colors ${
                    picked
                      ? opt.score === 'Optimal Strategy'
                        ? 'border-emerald-500 bg-emerald-950/30 text-white'
                        : 'border-amber-500 bg-amber-950/30 text-white'
                      : 'border-slate-800 bg-[#0B111E] text-slate-300 hover:border-slate-700'
                  }`}
                >
                  <p className="font-medium">{opt.label}</p>
                  {picked && (
                    <p className="mt-2 text-[11px] leading-relaxed text-slate-200">
                      <span className="font-semibold">{opt.score}:</span> {opt.outcome}
                    </p>
                  )}
                </button>
              );
            })}
          </div>
        </section>

        {/* Resume Bullet Impact Transformer */}
        <section className="rounded-xl border border-slate-800 bg-[#11192B] p-6 lg:col-span-5">
          <div className="flex items-center gap-2 text-blue-400">
            <Briefcase className="h-4 w-4" aria-hidden="true" />
            <h2 className="font-display text-lg font-semibold text-white">Resume Impact Bullet Builder</h2>
          </div>
          <p className="mt-1 text-xs text-slate-400">
            Transform vague duty statements into quantified Action + Metric + Outcome bullets.
          </p>

          <div className="mt-4 space-y-3">
            <div>
              <label htmlFor="res-verb" className="block text-xs text-slate-300">
                Action Verb
              </label>
              <select
                id="res-verb"
                value={actionVerb}
                onChange={(e) => setActionVerb(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-700 bg-[#0B111E] px-3 py-2 text-xs text-white"
              >
                <option value="Led">Led</option>
                <option value="Engineered">Engineered</option>
                <option value="Negotiated">Negotiated</option>
                <option value="Launched">Launched</option>
                <option value="Automated">Automated</option>
              </select>
            </div>
            <div>
              <label htmlFor="res-task" className="block text-xs text-slate-300">
                What did you work on?
              </label>
              <input
                id="res-task"
                type="text"
                value={rawTask}
                onChange={(e) => setRawTask(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-700 bg-[#0B111E] px-3 py-2 text-xs text-white"
              />
            </div>
            <div>
              <label htmlFor="res-metric" className="block text-xs text-slate-300">
                Measurable Outcome / Number
              </label>
              <input
                id="res-metric"
                type="text"
                value={metricValue}
                onChange={(e) => setMetricValue(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-700 bg-[#0B111E] px-3 py-2 text-xs text-white"
              />
            </div>

            <div className="rounded-lg border border-emerald-500/30 bg-emerald-950/20 p-4">
              <div className="flex items-center gap-1.5 text-xs font-medium text-emerald-400">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                <span>High-Impact Resume Bullet</span>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-white">
                {actionVerb} {rawTask.trim()}, resulting in {metricValue.trim()}.
              </p>
            </div>
          </div>
        </section>
      </div>

      {/* Lessons */}
      <section className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {skillLessons.map((lesson) => {
          const done = user.progress.completedLessonIds.includes(lesson.id);
          return (
            <div key={lesson.id} className="rounded-xl border border-slate-800 bg-[#11192B] p-5">
              <p className="text-xs text-slate-400">
                {lesson.level} · {lesson.durationMinutes} min · +{lesson.xpReward} XP
              </p>
              <h3 className="mt-1.5 font-display text-lg font-semibold text-white">{lesson.title}</h3>
              <p className="mt-2 text-xs leading-relaxed text-slate-300">{lesson.summary}</p>
              <p className="mt-3 text-xs text-slate-400">Example: {lesson.realWorldExample}</p>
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
                  {done ? 'Completed' : `Complete Skill Module (+${lesson.xpReward} XP)`}
                </button>
              </div>
            </div>
          );
        })}
      </section>
    </div>
  );
}
