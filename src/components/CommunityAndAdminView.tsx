import { useEffect, useState } from 'react';
import { BarChart3, Lock, MessageSquarePlus, Shield, Trophy, Users } from 'lucide-react';
import { apiRequest, fetchLeaderboard, setSessionToken } from '../api/client';
import {
  CommunityPoll,
  FeedbackItem,
  Lesson,
  MacroArticle,
  PublicLeaderboardEntry,
  UserProfile,
} from '../types/nexora';

interface CommunityViewProps {
  user: UserProfile;
  polls: CommunityPoll[];
  feedback: FeedbackItem[];
  onDataUpdated: (payload: {
    user?: UserProfile;
    polls?: CommunityPoll[];
    feedback?: FeedbackItem[];
  }) => void;
}

export function CommunityView({ user, polls, feedback, onDataUpdated }: CommunityViewProps) {
  const [leaderboard, setLeaderboard] = useState<PublicLeaderboardEntry[]>([]);
  const [fbType, setFbType] = useState<FeedbackItem['type']>('Suggestion');
  const [fbModule, setFbModule] = useState('Paper Trading Simulator');
  const [fbRating, setFbRating] = useState(5);
  const [fbMessage, setFbMessage] = useState('');
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchLeaderboard()
      .then((res) => setLeaderboard(res.leaderboard))
      .catch(() => {});
  }, [user.progress.xp, user.preferences.privacyHideFromLeaderboard]);

  async function handleFeedbackSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setNotice(null);
    try {
      const res = await apiRequest<{ feedback: FeedbackItem[]; user: UserProfile }>('/api/community/feedback', {
        method: 'POST',
        body: JSON.stringify({
          type: fbType,
          moduleName: fbModule,
          rating: fbRating,
          message: fbMessage,
        }),
      });
      onDataUpdated({ feedback: res.feedback, user: res.user });
      setFbMessage('');
      setNotice('Thank you! Feedback submitted (+25 XP).');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unable to submit feedback.');
    }
  }

  async function handleVote(pollId: string, optionId: string) {
    setError(null);
    try {
      const res = await apiRequest<{ polls: CommunityPoll[] }>(`/api/community/polls/${pollId}/vote`, {
        method: 'POST',
        body: JSON.stringify({ optionId }),
      });
      onDataUpdated({ polls: res.polls });
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Could not record vote.');
    }
  }

  return (
    <div className="space-y-8">
      <div className="border-b border-slate-800 pb-6">
        <p className="text-xs font-medium text-blue-400">Module 08 · Learner Voice &amp; Community</p>
        <h1 className="mt-1 font-display text-2xl font-bold text-white sm:text-3xl">
          Community Insights, Feedback &amp; Learning Leaderboard
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          Shape future curriculum modules, vote in polls, and celebrate consistent study habits with privacy controls.
        </p>
      </div>

      {error && (
        <div className="rounded-lg border border-red-500/40 bg-red-950/40 p-3 text-xs text-red-200">{error}</div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Feedback Submission Form */}
        <form
          onSubmit={handleFeedbackSubmit}
          className="space-y-4 rounded-xl border border-slate-800 bg-[#11192B] p-6 lg:col-span-5"
        >
          <div className="flex items-center gap-2 text-blue-400">
            <MessageSquarePlus className="h-4 w-4" aria-hidden="true" />
            <h2 className="font-display text-lg font-semibold text-white">Submit Feedback or Request</h2>
          </div>

          {notice && (
            <div className="rounded-lg border border-emerald-500/40 bg-emerald-950/30 p-3 text-xs text-emerald-200">
              {notice}
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="fb-type" className="block text-xs text-slate-300">
                Feedback Category
              </label>
              <select
                id="fb-type"
                value={fbType}
                onChange={(e) => setFbType(e.target.value as FeedbackItem['type'])}
                className="mt-1 w-full rounded-lg border border-slate-700 bg-[#0B111E] px-3 py-2 text-xs text-white"
              >
                <option value="Suggestion">Suggestion</option>
                <option value="Lesson Request">Lesson Request</option>
                <option value="Feature Request">Feature Request</option>
                <option value="Bug Report">Technical Issue</option>
                <option value="Content Report">Report Content</option>
              </select>
            </div>
            <div>
              <label htmlFor="fb-mod" className="block text-xs text-slate-300">
                Target Module
              </label>
              <select
                id="fb-mod"
                value={fbModule}
                onChange={(e) => setFbModule(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-700 bg-[#0B111E] px-3 py-2 text-xs text-white"
              >
                <option value="Financial Literacy Academy">Financial Literacy</option>
                <option value="Stock Market Academy">Stock Market Hub</option>
                <option value="Paper Trading Simulator">Paper Trading</option>
                <option value="Entrepreneurship Academy">Entrepreneurship</option>
                <option value="Tech Creation Lab">Tech Creation Lab</option>
                <option value="Macro & Geopolitics">Macro &amp; Geopolitics</option>
                <option value="Real-World Skills">Real-World Skills</option>
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="fb-rating" className="flex justify-between text-xs text-slate-300">
              <span>Module Rating</span>
              <span className="font-mono text-amber-400">{fbRating} / 5 Stars</span>
            </label>
            <input
              id="fb-rating"
              type="range"
              min={1}
              max={5}
              value={fbRating}
              onChange={(e) => setFbRating(Number(e.target.value))}
              className="mt-1.5 w-full accent-blue-500"
            />
          </div>

          <div>
            <label htmlFor="fb-msg" className="block text-xs text-slate-300">
              Your Suggestion, Issue, or Experience
            </label>
            <textarea
              id="fb-msg"
              required
              rows={3}
              value={fbMessage}
              onChange={(e) => setFbMessage(e.target.value)}
              placeholder="Tell us what lesson, simulation, or improvement would help you learn faster..."
              className="mt-1 w-full rounded-lg border border-slate-700 bg-[#0B111E] px-3 py-2 text-xs text-white"
            />
          </div>

          <button
            type="submit"
            className="w-full rounded-lg bg-blue-600 py-2.5 text-xs font-semibold text-white hover:bg-blue-500"
          >
            Submit Feedback (+25 XP)
          </button>
        </form>

        {/* Community Polls & Recent Feedback */}
        <div className="space-y-6 lg:col-span-7">
          <section className="rounded-xl border border-slate-800 bg-[#11192B] p-6">
            <h2 className="font-display text-lg font-semibold text-white">Community Curriculum Polls</h2>
            <div className="mt-4 space-y-5">
              {polls.map((poll) => {
                const totalVotes = poll.options.reduce((s, o) => s + o.votes, 0) || 1;
                const hasVoted = poll.votedUserIds.includes(user.id);
                return (
                  <div key={poll.id} className="rounded-lg border border-slate-800 bg-[#0B111E] p-4">
                    <p className="text-[11px] text-slate-400">{poll.category}</p>
                    <h3 className="mt-1 text-sm font-semibold text-white">{poll.question}</h3>
                    <div className="mt-3 space-y-2">
                      {poll.options.map((opt) => {
                        const pct = Math.round((opt.votes / totalVotes) * 100);
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            disabled={hasVoted}
                            onClick={() => handleVote(poll.id, opt.id)}
                            className="relative w-full overflow-hidden rounded-lg border border-slate-800 bg-[#11192B] px-3.5 py-2 text-left text-xs transition-colors hover:border-blue-500 disabled:cursor-default"
                          >
                            <div
                              className="absolute inset-y-0 left-0 bg-blue-600/20 transition-all"
                              style={{ width: `${pct}%` }}
                            />
                            <div className="relative flex justify-between gap-2">
                              <span className="text-slate-200">{opt.label}</span>
                              <span className="font-mono text-slate-400 tabular-nums">
                                {pct}% ({opt.votes})
                              </span>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="rounded-xl border border-slate-800 bg-[#11192B] p-6">
            <h2 className="font-display text-lg font-semibold text-white">Recent Community Suggestions</h2>
            <div className="mt-4 space-y-3">
              {feedback.slice(0, 5).map((item) => (
                <div key={item.id} className="rounded-lg border border-slate-800 bg-[#0B111E] p-3.5">
                  <div className="flex flex-wrap justify-between gap-2 text-[11px] text-slate-400">
                    <span>
                      {item.type} · {item.moduleName} · {item.rating}/5 ★
                    </span>
                    <span className="text-blue-400">Status: {item.status}</span>
                  </div>
                  <p className="mt-1.5 text-xs text-slate-200">{item.message}</p>
                  <p className="mt-1 text-[11px] text-slate-500">— {item.authorName}</p>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>

      {/* Privacy-Respecting Learning Leaderboard */}
      <section className="rounded-xl border border-slate-800 bg-[#11192B] p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-amber-400">
            <Trophy className="h-4 w-4" aria-hidden="true" />
            <h2 className="font-display text-lg font-semibold text-white">
              Learning &amp; Consistency Leaderboard
            </h2>
          </div>
          <p className="text-xs text-slate-400">
            Ranked by Learning XP &amp; Streak (never simulated profits). Privacy mode hides real names.
          </p>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400">
                <th className="py-2.5 pr-4 font-medium">Rank</th>
                <th className="py-2.5 pr-4 font-medium">Learner</th>
                <th className="py-2.5 pr-4 text-right font-medium">Level</th>
                <th className="py-2.5 pr-4 text-right font-medium">Knowledge Score</th>
                <th className="py-2.5 pr-4 text-right font-medium">Streak</th>
                <th className="py-2.5 text-right font-medium">Learning XP</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {leaderboard.map((row) => (
                <tr key={row.rank} className={row.isCurrentUser ? 'bg-blue-950/30' : ''}>
                  <td className="py-2.5 pr-4 font-mono text-slate-300 tabular-nums">#{row.rank}</td>
                  <td className="py-2.5 pr-4 font-medium text-white">
                    {row.displayName} {row.isCurrentUser ? '(You)' : ''}
                  </td>
                  <td className="py-2.5 pr-4 text-right font-mono text-slate-300 tabular-nums">Lv {row.level}</td>
                  <td className="py-2.5 pr-4 text-right font-mono text-blue-400 tabular-nums">
                    {row.knowledgeScore}/100
                  </td>
                  <td className="py-2.5 pr-4 text-right font-mono text-amber-400 tabular-nums">
                    {row.streakDays}d
                  </td>
                  <td className="py-2.5 text-right font-mono font-semibold text-emerald-400 tabular-nums">
                    {row.xp} XP
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

interface AdminConsoleViewProps {
  user: UserProfile;
  adminConfigured: boolean;
  onUserUpdated: (user: UserProfile) => void;
  onCurriculumUpdated: (lessons: Lesson[], articles: MacroArticle[], feedback: FeedbackItem[]) => void;
}

interface AdminOverviewData {
  stats: {
    activeLearners: number;
    totalLessons: number;
    totalArticles: number;
    totalLessonsCompleted: number;
    totalSimulatedTrades: number;
    openFeedbackCount: number;
  };
  users: {
    id: string;
    name: string;
    email: string;
    role: string;
    xp: number;
    streakDays: number;
    completedLessons: number;
    ageBracket: string;
  }[];
  feedback: FeedbackItem[];
}

export function AdminConsoleView({
  user,
  adminConfigured,
  onUserUpdated,
  onCurriculumUpdated,
}: AdminConsoleViewProps) {
  const [passcode, setPasscode] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [overview, setOverview] = useState<AdminOverviewData | null>(null);
  const [actionNotice, setActionNotice] = useState<string | null>(null);

  // Create Lesson Form
  const [lessonTitle, setLessonTitle] = useState('');
  const [lessonCat, setLessonCat] = useState<Lesson['category']>('financial-literacy');
  const [lessonLevel, setLessonLevel] = useState<Lesson['level']>('Beginner');
  const [lessonSummary, setLessonSummary] = useState('');

  // Create Macro Article Form
  const [artTitle, setArtTitle] = useState('');
  const [artCategory, setArtCategory] = useState<MacroArticle['category']>('Monetary Policy');
  const [artSource, setArtSource] = useState('Reserve Bank of India');
  const [artWhatHappened, setArtWhatHappened] = useState('');
  const [artTakeaway, setArtTakeaway] = useState('');

  async function loadAdminData() {
    const data = await apiRequest<AdminOverviewData>('/api/admin/overview');
    setOverview(data);
  }

  useEffect(() => {
    if (user.role === 'admin') {
      loadAdminData().catch(() => {});
    }
  }, [user.role]);

  async function handleClaimOrUnlock(e: React.FormEvent) {
    e.preventDefault();
    setAuthError(null);
    try {
      const res = await apiRequest<{ token: string; user: UserProfile }>('/api/admin/claim', {
        method: 'POST',
        body: JSON.stringify({ passcode }),
      });
      setSessionToken(res.token);
      onUserUpdated(res.user);
      setPasscode('');
    } catch (err: unknown) {
      setAuthError(err instanceof Error ? err.message : 'Admin verification failed.');
    }
  }

  async function handleTriageFeedback(id: string, status: FeedbackItem['status']) {
    const res = await apiRequest<{ feedback: FeedbackItem[] }>(`/api/admin/feedback/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
    if (overview) {
      setOverview({ ...overview, feedback: res.feedback });
    }
    const boot = await apiRequest<{ lessons: Lesson[]; articles: MacroArticle[]; feedback: FeedbackItem[] }>(
      '/api/bootstrap'
    );
    onCurriculumUpdated(boot.lessons, boot.articles, boot.feedback);
  }

  async function handleCreateLesson(e: React.FormEvent) {
    e.preventDefault();
    setActionNotice(null);
    const res = await apiRequest<{ lessons: Lesson[] }>('/api/admin/lessons', {
      method: 'POST',
      body: JSON.stringify({
        title: lessonTitle,
        category: lessonCat,
        level: lessonLevel,
        summary: lessonSummary,
      }),
    });
    setLessonTitle('');
    setLessonSummary('');
    setActionNotice(`Published new lesson "${res.lessons[0]?.title}" to academies.`);
    const boot = await apiRequest<{ lessons: Lesson[]; articles: MacroArticle[]; feedback: FeedbackItem[] }>(
      '/api/bootstrap'
    );
    onCurriculumUpdated(boot.lessons, boot.articles, boot.feedback);
    loadAdminData().catch(() => {});
  }

  async function handlePublishArticle(e: React.FormEvent) {
    e.preventDefault();
    setActionNotice(null);
    await apiRequest<{ articles: MacroArticle[] }>('/api/admin/articles', {
      method: 'POST',
      body: JSON.stringify({
        title: artTitle,
        category: artCategory,
        sourceName: artSource,
        whatHappened: artWhatHappened,
        learnerTakeaway: artTakeaway,
      }),
    });
    setArtTitle('');
    setArtWhatHappened('');
    setArtTakeaway('');
    setActionNotice('Published new 6-part Current Affairs & Macro brief.');
    const boot = await apiRequest<{ lessons: Lesson[]; articles: MacroArticle[]; feedback: FeedbackItem[] }>(
      '/api/bootstrap'
    );
    onCurriculumUpdated(boot.lessons, boot.articles, boot.feedback);
    loadAdminData().catch(() => {});
  }

  if (user.role !== 'admin') {
    return (
      <div className="mx-auto max-w-lg py-10">
        <div className="rounded-xl border border-slate-800 bg-[#11192B] p-6">
          <div className="flex items-center gap-2 text-blue-400">
            <Lock className="h-4 w-4" aria-hidden="true" />
            <p className="text-xs font-medium">NEXORA Administration Console</p>
          </div>
          <h1 className="mt-2 font-display text-2xl font-bold text-white">
            {adminConfigured ? 'Unlock Admin Console' : 'First-Run Admin Setup & Claim'}
          </h1>
          <p className="mt-2 text-xs leading-relaxed text-slate-400">
            {adminConfigured
              ? 'Enter your administrator passcode to manage lessons, macro briefs, users, and feedback moderation.'
              : 'No administrator passcode is configured yet. Choose a secure passcode (min 6 characters) to claim administrator access for this workspace.'}
          </p>

          {authError && (
            <div className="mt-4 rounded-lg border border-red-500/40 bg-red-950/40 p-3 text-xs text-red-200">
              {authError}
            </div>
          )}

          <form onSubmit={handleClaimOrUnlock} className="mt-5 space-y-4">
            <div>
              <label htmlFor="adm-pass" className="block text-xs text-slate-300">
                {adminConfigured ? 'Administrator Passcode' : 'Set New Administrator Passcode'}
              </label>
              <input
                id="adm-pass"
                type="password"
                required
                minLength={6}
                value={passcode}
                onChange={(e) => setPasscode(e.target.value)}
                placeholder="Enter at least 6 characters"
                className="mt-1.5 w-full rounded-lg border border-slate-700 bg-[#0B111E] px-3.5 py-2.5 text-sm text-white"
              />
            </div>
            <button
              type="submit"
              className="w-full rounded-lg bg-blue-600 py-2.5 text-xs font-semibold text-white hover:bg-blue-500"
            >
              {adminConfigured ? 'Verify & Open Admin Console' : 'Claim Admin Access'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-6">
        <div>
          <p className="text-xs font-medium text-blue-400">Protected Role-Based Console</p>
          <h1 className="mt-1 font-display text-2xl font-bold text-white sm:text-3xl">
            NEXORA Administration Dashboard
          </h1>
        </div>
        {actionNotice && <p className="text-xs text-emerald-400">{actionNotice}</p>}
      </div>

      {/* Platform Engagement Stats */}
      {overview && (
        <section className="grid grid-cols-2 gap-4 lg:grid-cols-6">
          <div className="rounded-xl border border-slate-800 bg-[#11192B] p-4">
            <p className="text-[11px] text-slate-400">Learners</p>
            <p className="mt-1 font-mono text-xl font-semibold text-white tabular-nums">
              {overview.stats.activeLearners}
            </p>
          </div>
          <div className="rounded-xl border border-slate-800 bg-[#11192B] p-4">
            <p className="text-[11px] text-slate-400">Published Lessons</p>
            <p className="mt-1 font-mono text-xl font-semibold text-white tabular-nums">
              {overview.stats.totalLessons}
            </p>
          </div>
          <div className="rounded-xl border border-slate-800 bg-[#11192B] p-4">
            <p className="text-[11px] text-slate-400">Macro Briefs</p>
            <p className="mt-1 font-mono text-xl font-semibold text-white tabular-nums">
              {overview.stats.totalArticles}
            </p>
          </div>
          <div className="rounded-xl border border-slate-800 bg-[#11192B] p-4">
            <p className="text-[11px] text-slate-400">Completions</p>
            <p className="mt-1 font-mono text-xl font-semibold text-emerald-400 tabular-nums">
              {overview.stats.totalLessonsCompleted}
            </p>
          </div>
          <div className="rounded-xl border border-slate-800 bg-[#11192B] p-4">
            <p className="text-[11px] text-slate-400">Paper Orders</p>
            <p className="mt-1 font-mono text-xl font-semibold text-blue-400 tabular-nums">
              {overview.stats.totalSimulatedTrades}
            </p>
          </div>
          <div className="rounded-xl border border-slate-800 bg-[#11192B] p-4">
            <p className="text-[11px] text-slate-400">Open Feedback</p>
            <p className="mt-1 font-mono text-xl font-semibold text-amber-400 tabular-nums">
              {overview.stats.openFeedbackCount}
            </p>
          </div>
        </section>
      )}

      {/* Lesson Builder + Macro Article Publisher */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <form onSubmit={handleCreateLesson} className="space-y-3 rounded-xl border border-slate-800 bg-[#11192B] p-6">
          <div className="flex items-center gap-2 text-blue-400">
            <BarChart3 className="h-4 w-4" aria-hidden="true" />
            <h2 className="font-display text-base font-semibold text-white">Create &amp; Publish Lesson</h2>
          </div>
          <input
            type="text"
            required
            value={lessonTitle}
            onChange={(e) => setLessonTitle(e.target.value)}
            placeholder="Lesson Title (e.g. Term Life vs. Health Insurance)"
            className="w-full rounded-lg border border-slate-700 bg-[#0B111E] px-3 py-2 text-xs text-white"
          />
          <div className="grid grid-cols-2 gap-3">
            <select
              value={lessonCat}
              onChange={(e) => setLessonCat(e.target.value as Lesson['category'])}
              className="rounded-lg border border-slate-700 bg-[#0B111E] px-3 py-2 text-xs text-white"
            >
              <option value="financial-literacy">Financial Literacy</option>
              <option value="stock-market">Stock Market</option>
              <option value="entrepreneurship">Entrepreneurship</option>
              <option value="real-world-skills">Real-World Skills</option>
            </select>
            <select
              value={lessonLevel}
              onChange={(e) => setLessonLevel(e.target.value as Lesson['level'])}
              className="rounded-lg border border-slate-700 bg-[#0B111E] px-3 py-2 text-xs text-white"
            >
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
            </select>
          </div>
          <textarea
            required
            rows={3}
            value={lessonSummary}
            onChange={(e) => setLessonSummary(e.target.value)}
            placeholder="Core educational explanation..."
            className="w-full rounded-lg border border-slate-700 bg-[#0B111E] px-3 py-2 text-xs text-white"
          />
          <button
            type="submit"
            className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-500"
          >
            Publish Lesson
          </button>
        </form>

        <form onSubmit={handlePublishArticle} className="space-y-3 rounded-xl border border-slate-800 bg-[#11192B] p-6">
          <div className="flex items-center gap-2 text-blue-400">
            <Shield className="h-4 w-4" aria-hidden="true" />
            <h2 className="font-display text-base font-semibold text-white">Publish Macro Intelligence Brief</h2>
          </div>
          <input
            type="text"
            required
            value={artTitle}
            onChange={(e) => setArtTitle(e.target.value)}
            placeholder="Headline (e.g. Global Trade Tariff Update)"
            className="w-full rounded-lg border border-slate-700 bg-[#0B111E] px-3 py-2 text-xs text-white"
          />
          <div className="grid grid-cols-2 gap-3">
            <select
              value={artCategory}
              onChange={(e) => setArtCategory(e.target.value as MacroArticle['category'])}
              className="rounded-lg border border-slate-700 bg-[#0B111E] px-3 py-2 text-xs text-white"
            >
              <option value="Monetary Policy">Monetary Policy</option>
              <option value="Global Trade">Global Trade</option>
              <option value="Geopolitics">Geopolitics</option>
              <option value="Energy Markets">Energy Markets</option>
              <option value="Corporate & Budgets">Corporate &amp; Budgets</option>
            </select>
            <input
              type="text"
              value={artSource}
              onChange={(e) => setArtSource(e.target.value)}
              placeholder="Verified Source Name"
              className="rounded-lg border border-slate-700 bg-[#0B111E] px-3 py-2 text-xs text-white"
            />
          </div>
          <textarea
            required
            rows={2}
            value={artWhatHappened}
            onChange={(e) => setArtWhatHappened(e.target.value)}
            placeholder="01. What happened? (Verified facts)"
            className="w-full rounded-lg border border-slate-700 bg-[#0B111E] px-3 py-2 text-xs text-white"
          />
          <input
            type="text"
            value={artTakeaway}
            onChange={(e) => setArtTakeaway(e.target.value)}
            placeholder="06. Key takeaway for learners"
            className="w-full rounded-lg border border-slate-700 bg-[#0B111E] px-3 py-2 text-xs text-white"
          />
          <button
            type="submit"
            className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-500"
          >
            Publish Brief
          </button>
        </form>
      </div>

      {/* Feedback Triage & Moderation + User Directory */}
      {overview && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <section className="rounded-xl border border-slate-800 bg-[#11192B] p-6 lg:col-span-6">
            <h2 className="font-display text-base font-semibold text-white">Feedback &amp; Moderation Queue</h2>
            <div className="mt-4 space-y-3">
              {overview.feedback.map((item) => (
                <div key={item.id} className="rounded-lg border border-slate-800 bg-[#0B111E] p-3.5">
                  <div className="flex items-center justify-between gap-2 text-[11px] text-slate-400">
                    <span>
                      {item.type} · {item.moduleName} · {item.authorName}
                    </span>
                    <select
                      aria-label={`Set status for feedback ${item.id}`}
                      value={item.status}
                      onChange={(e) => handleTriageFeedback(item.id, e.target.value as FeedbackItem['status'])}
                      className="rounded border border-slate-700 bg-[#11192B] px-2 py-1 text-[11px] text-white"
                    >
                      <option value="Open">Open</option>
                      <option value="Under Review">Under Review</option>
                      <option value="Planned">Planned</option>
                      <option value="Resolved">Resolved</option>
                      <option value="Moderated">Hide (Moderated)</option>
                    </select>
                  </div>
                  <p className="mt-1.5 text-xs text-slate-200">{item.message}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-xl border border-slate-800 bg-[#11192B] p-6 lg:col-span-6">
            <div className="flex items-center gap-2 text-blue-400">
              <Users className="h-4 w-4" aria-hidden="true" />
              <h2 className="font-display text-base font-semibold text-white">Registered Learners</h2>
            </div>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400">
                    <th className="py-2 pr-3 font-medium">Name</th>
                    <th className="py-2 pr-3 font-medium">Age</th>
                    <th className="py-2 pr-3 font-medium">Role</th>
                    <th className="py-2 text-right font-medium">XP</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70">
                  {overview.users.map((u) => (
                    <tr key={u.id}>
                      <td className="py-2 pr-3 text-white">{u.name}</td>
                      <td className="py-2 pr-3 text-slate-400">{u.ageBracket}</td>
                      <td className="py-2 pr-3 text-slate-300">{u.role}</td>
                      <td className="py-2 text-right font-mono text-blue-400 tabular-nums">{u.xp}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
