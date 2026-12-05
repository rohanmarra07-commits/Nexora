import { useEffect, useState } from 'react';
import {
  BookOpen,
  Bot,
  Briefcase,
  CandlestickChart,
  Code2,
  Compass,
  FileText,
  Globe2,
  LayoutDashboard,
  Menu,
  MessageSquare,
  Settings,
  Shield,
  TrendingUp,
  X,
} from 'lucide-react';
import {
  apiRequest,
  fetchBootstrap,
  fetchSessionStatus,
  logoutAccount,
  setSessionToken,
  startDemoSession,
} from './api/client';
import { AcademyView } from './components/AcademyView';
import { AccountSettingsView } from './components/AccountSettingsView';
import { AuthAndOnboardingModal } from './components/AuthAndOnboardingModal';
import { CareerGuidanceView } from './components/CareerGuidanceView';
import { AdminConsoleView, CommunityView } from './components/CommunityAndAdminView';
import { DashboardView } from './components/DashboardView';
import { EntrepreneurshipView } from './components/EntrepreneurshipView';
import { LandingPage } from './components/LandingPage';
import { MacroGeopoliticsView } from './components/MacroGeopoliticsView';
import { MentorChatView } from './components/MentorChatView';
import { PaperTradingView } from './components/PaperTradingView';
import { RealWorldSkillsView } from './components/RealWorldSkillsView';
import { TechLabView } from './components/TechLabView';
import { calculateLevelFromXp } from './lib/gamification';
import {
  CareerGuide,
  CommunityPoll,
  FeedbackItem,
  Lesson,
  MacroArticle,
  StockSymbol,
  TechPortfolioProject,
  UserProfile,
} from './types/nexora';

type WorkspaceTab =
  | 'dashboard'
  | 'financial-literacy'
  | 'stock-market'
  | 'paper-trading'
  | 'entrepreneurship'
  | 'tech-lab'
  | 'macro-geopolitics'
  | 'real-world-skills'
  | 'careers'
  | 'mentor'
  | 'community'
  | 'admin'
  | 'settings';

const NAV_ITEMS: { id: WorkspaceTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'financial-literacy', label: 'Financial Literacy', icon: BookOpen },
  { id: 'stock-market', label: 'Stock Market Hub', icon: TrendingUp },
  { id: 'paper-trading', label: 'Paper Trading', icon: CandlestickChart },
  { id: 'entrepreneurship', label: 'Venture Building', icon: Compass },
  { id: 'tech-lab', label: 'Tech Creation Lab', icon: Code2 },
  { id: 'macro-geopolitics', label: 'Macro & Geopolitics', icon: Globe2 },
  { id: 'real-world-skills', label: 'Real-World Skills', icon: Briefcase },
  { id: 'careers', label: 'Career PDFs', icon: FileText },
  { id: 'mentor', label: 'Personal Mentor', icon: Bot },
  { id: 'community', label: 'Community & Polls', icon: MessageSquare },
  { id: 'admin', label: 'Admin Console', icon: Shield },
  { id: 'settings', label: 'Profile & Settings', icon: Settings },
];

export default function App() {
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [stocks, setStocks] = useState<StockSymbol[]>([]);
  const [articles, setArticles] = useState<MacroArticle[]>([]);
  const [polls, setPolls] = useState<CommunityPoll[]>([]);
  const [feedback, setFeedback] = useState<FeedbackItem[]>([]);
  const [techProjects, setTechProjects] = useState<TechPortfolioProject[]>([]);
  const [careerGuides, setCareerGuides] = useState<CareerGuide[]>([]);
  const [adminConfigured, setAdminConfigured] = useState(false);

  const [user, setUser] = useState<UserProfile | null>(null);
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('dashboard');
  const [selectedLessonId, setSelectedLessonId] = useState<string | null>(null);
  const [authModalMode, setAuthModalMode] = useState<'login' | 'register' | 'onboarding' | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mentorDrawerOpen, setMentorDrawerOpen] = useState(false);

  useEffect(() => {
    let cancelled = false;
    async function init() {
      try {
        const boot = await fetchBootstrap();
        if (cancelled) return;
        setLessons(boot.lessons);
        setStocks(boot.stocks);
        setArticles(boot.articles);
        setPolls(boot.polls);
        setFeedback(boot.feedback);
        setTechProjects(boot.techProjects);
        setCareerGuides(boot.careerGuides ?? []);
        setAdminConfigured(boot.adminConfigured);

        // Support ?autostart=1 to jump straight into interactive workspace
        const params = new URLSearchParams(window.location.search);
        if (params.get('autostart') === '1') {
          const demo = await startDemoSession();
          if (!cancelled) {
            setSessionToken(demo.token);
            setUser(demo.user);
          }
        } else {
          // Restore active cookie session seamlessly across reloads
          const session = await fetchSessionStatus();
          if (!cancelled && session.authenticated && session.user) {
            setUser(session.user);
          }
        }
      } catch (err: unknown) {
        if (!cancelled) {
          setLoadError(err instanceof Error ? err.message : 'Unable to load NEXORA.');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    init();
    return () => {
      cancelled = true;
    };
  }, []);

  async function handleEnterPlatform(mode: 'login' | 'register' | 'demo' = 'demo') {
    if (mode === 'demo') {
      try {
        const demo = await startDemoSession();
        setSessionToken(demo.token);
        setUser(demo.user);
        setActiveTab('dashboard');
      } catch {
        setAuthModalMode('login');
      }
      return;
    }
    setAuthModalMode(mode);
  }

  function handleAuthenticated(token: string | null, nextUser: UserProfile) {
    if (token) setSessionToken(token);
    setUser(nextUser);
    if (!nextUser.preferences.onboardingCompleted) {
      setAuthModalMode('onboarding');
    }
  }

  async function handleCompleteLesson(lessonId: string, quizScore: number) {
    const res = await apiRequest<{ user: UserProfile }>(`/api/lessons/${lessonId}/complete`, {
      method: 'POST',
      body: JSON.stringify({ quizScore }),
    });
    setUser(res.user);
  }

  async function handleToggleSaveLesson(lessonId: string) {
    const res = await apiRequest<{ user: UserProfile }>(`/api/lessons/${lessonId}/toggle-save`, {
      method: 'POST',
    });
    setUser(res.user);
  }

  async function handleCompleteChallenge(challengeId: string) {
    const res = await apiRequest<{ user: UserProfile }>(`/api/challenges/${challengeId}/complete`, {
      method: 'POST',
    });
    setUser(res.user);
  }

  function handleOpenLessonFromDashboard(lesson: Lesson) {
    setSelectedLessonId(lesson.id);
    if (lesson.category === 'stock-market') {
      setActiveTab('stock-market');
    } else if (lesson.category === 'entrepreneurship') {
      setActiveTab('entrepreneurship');
    } else if (lesson.category === 'tech-lab') {
      setActiveTab('tech-lab');
    } else if (lesson.category === 'real-world-skills') {
      setActiveTab('real-world-skills');
    } else {
      setActiveTab('financial-literacy');
    }
  }

  async function handleSignOut(everywhere = false) {
    try {
      await logoutAccount(everywhere);
    } catch {
      // Proceed with local cleanup even if session was already expired
    }
    setSessionToken(null);
    setUser(null);
    setMentorDrawerOpen(false);
    setActiveTab('dashboard');
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0B111E] text-sm text-slate-400">
        Loading NEXORA workspace...
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0B111E] p-6">
        <div className="max-w-md rounded-xl border border-red-500/40 bg-[#11192B] p-6 text-center">
          <h1 className="font-display text-lg font-semibold text-white">Connection Error</h1>
          <p className="mt-2 text-xs text-slate-300">{loadError}</p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <>
        <LandingPage
          onEnterPlatform={handleEnterPlatform}
          articles={articles}
          lessonCount={lessons.length}
          stockCount={stocks.length}
        />
        {authModalMode && (
          <AuthAndOnboardingModal
            initialMode={authModalMode}
            existingUser={null}
            onClose={() => setAuthModalMode(null)}
            onAuthenticated={handleAuthenticated}
          />
        )}
      </>
    );
  }

  const levelInfo = calculateLevelFromXp(user.progress.xp);
  const currentNavLabel = NAV_ITEMS.find((i) => i.id === activeTab)?.label ?? 'Dashboard';

  return (
    <div className="flex min-h-screen bg-[#0B111E] text-slate-100">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-slate-800/90 bg-[#0D1424] lg:flex">
        <div className="flex items-center justify-between border-b border-slate-800/90 px-5 py-4">
          <button
            type="button"
            onClick={() => setActiveTab('dashboard')}
            className="font-display text-lg font-bold tracking-tight text-white"
          >
            NEXORA
          </button>
        </div>

        <nav aria-label="Workspace navigation" className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-xs font-medium transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-300 hover:bg-slate-800/60 hover:text-white'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="border-t border-slate-800/90 p-4">
          <p className="text-[11px] text-slate-400">
            Level {levelInfo.level} · {user.progress.xp} XP · {user.progress.streakDays}d Streak
          </p>
          <p className="mt-1 truncate text-xs font-semibold text-white">{user.name}</p>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-black/70" onClick={() => setMobileMenuOpen(false)} />
          <aside className="relative z-10 flex w-64 flex-col border-r border-slate-800 bg-[#0D1424]">
            <div className="flex items-center justify-between border-b border-slate-800 px-5 py-4">
              <span className="font-display text-lg font-bold text-white">NEXORA</span>
              <button
                type="button"
                aria-label="Close navigation menu"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded p-1 text-slate-400 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setActiveTab(item.id);
                      setMobileMenuOpen(false);
                    }}
                    className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-xs font-medium ${
                      active ? 'bg-blue-600 text-white' : 'text-slate-300 hover:bg-slate-800/60'
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </aside>
        </div>
      )}

      {/* Main Content Shell */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex items-center justify-between gap-4 border-b border-slate-800/90 bg-[#0B111E]/95 px-5 py-3.5 backdrop-blur-md">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              aria-label="Open navigation menu"
              onClick={() => setMobileMenuOpen(true)}
              className="rounded-lg border border-slate-800 p-2 text-slate-300 hover:text-white lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>
            <p className="truncate text-xs text-slate-400">
              NEXORA <span aria-hidden="true">/</span>{' '}
              <span className="font-medium text-white">{currentNavLabel}</span>
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <span className="hidden font-mono text-xs text-slate-300 tabular-nums sm:inline">
              {user.progress.xp} XP · {user.progress.streakDays}d Streak
            </span>
            {activeTab !== 'mentor' && (
              <button
                type="button"
                onClick={() => setMentorDrawerOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-blue-500/40 bg-blue-950/40 px-3 py-1.5 text-xs font-medium text-blue-300 hover:border-blue-400 hover:text-white whitespace-nowrap shrink-0"
              >
                <Bot className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Ask Mentor</span>
              </button>
            )}
            {!user.preferences.onboardingCompleted && (
              <button
                type="button"
                onClick={() => setAuthModalMode('onboarding')}
                className="rounded-lg bg-amber-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-amber-500 whitespace-nowrap"
              >
                Complete Setup
              </button>
            )}
            <button
              type="button"
              onClick={() => setActiveTab('settings')}
              className="rounded-lg border border-slate-700 bg-[#11192B] px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-slate-500 whitespace-nowrap"
            >
              {user.name.split(' ')[0]}
            </button>
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 px-5 py-7 sm:px-8">
          {activeTab === 'dashboard' && (
            <DashboardView
              user={user}
              lessons={lessons}
              stocks={stocks}
              articles={articles}
              onNavigate={(tab) => setActiveTab(tab as WorkspaceTab)}
              onOpenLesson={handleOpenLessonFromDashboard}
              onCompleteChallenge={handleCompleteChallenge}
            />
          )}

          {(activeTab === 'financial-literacy' || activeTab === 'stock-market') && (
            <AcademyView
              mode={activeTab}
              lessons={lessons}
              stocks={stocks}
              user={user}
              selectedLessonId={selectedLessonId}
              onSelectLesson={setSelectedLessonId}
              onCompleteLesson={handleCompleteLesson}
              onToggleSaveLesson={handleToggleSaveLesson}
              onJumpToPaperTrading={() => setActiveTab('paper-trading')}
            />
          )}

          {activeTab === 'paper-trading' && (
            <PaperTradingView user={user} stocks={stocks} onUserUpdated={setUser} />
          )}

          {activeTab === 'entrepreneurship' && (
            <EntrepreneurshipView
              user={user}
              lessons={lessons}
              onUserUpdated={setUser}
              onCompleteLesson={handleCompleteLesson}
            />
          )}

          {activeTab === 'tech-lab' && (
            <TechLabView
              user={user}
              projects={techProjects}
              onProjectsUpdated={(u, projs) => {
                setUser(u);
                setTechProjects(projs);
              }}
            />
          )}

          {activeTab === 'macro-geopolitics' && <MacroGeopoliticsView articles={articles} />}

          {activeTab === 'real-world-skills' && (
            <RealWorldSkillsView
              user={user}
              lessons={lessons}
              onCompleteLesson={handleCompleteLesson}
            />
          )}

          {activeTab === 'careers' && (
            <CareerGuidanceView
              user={user}
              careerGuides={careerGuides}
              onNavigateModule={(tab) => setActiveTab(tab as WorkspaceTab)}
              onOpenMentor={() => setActiveTab('mentor')}
            />
          )}

          {activeTab === 'mentor' && (
            <MentorChatView
              user={user}
              onUserUpdated={setUser}
              onNavigateModule={(tab) => setActiveTab(tab as WorkspaceTab)}
            />
          )}

          {activeTab === 'community' && (
            <CommunityView
              user={user}
              polls={polls}
              feedback={feedback}
              onDataUpdated={(payload) => {
                if (payload.user) setUser(payload.user);
                if (payload.polls) setPolls(payload.polls);
                if (payload.feedback) setFeedback(payload.feedback);
              }}
            />
          )}

          {activeTab === 'admin' && (
            <AdminConsoleView
              user={user}
              adminConfigured={adminConfigured}
              onUserUpdated={(u) => {
                setUser(u);
                setAdminConfigured(true);
              }}
              onCurriculumUpdated={(nextLessons, nextArticles, nextFeedback) => {
                setLessons(nextLessons);
                setArticles(nextArticles);
                setFeedback(nextFeedback);
              }}
            />
          )}

          {activeTab === 'settings' && (
            <AccountSettingsView
              user={user}
              lessons={lessons}
              onUserUpdated={setUser}
              onSignOut={handleSignOut}
            />
          )}
        </main>
      </div>

      {/* Quick Personal Mentor Slide-Over Drawer */}
      {mentorDrawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div className="fixed inset-0 bg-black/65" onClick={() => setMentorDrawerOpen(false)} />
          <aside
            aria-label="Personal Mentor quick drawer"
            className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-slate-800 bg-[#0D1424] p-4 shadow-2xl"
          >
            <div className="mb-3 flex items-center justify-between">
              <div>
                <p className="text-[11px] font-medium text-blue-400">Quick Mentor Access</p>
                <h2 className="font-display text-base font-bold text-white">NEXORA Personal Mentor</h2>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setMentorDrawerOpen(false);
                    setActiveTab('mentor');
                  }}
                  className="rounded-md border border-slate-700 px-2.5 py-1 text-[11px] text-slate-300 hover:text-white"
                >
                  Full View
                </button>
                <button
                  type="button"
                  aria-label="Close mentor drawer"
                  onClick={() => setMentorDrawerOpen(false)}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>
            <div className="min-h-0 flex-1">
              <MentorChatView user={user} onUserUpdated={setUser} compact />
            </div>
          </aside>
        </div>
      )}

      {authModalMode && (
        <AuthAndOnboardingModal
          initialMode={authModalMode}
          existingUser={user}
          onClose={() => setAuthModalMode(null)}
          onAuthenticated={handleAuthenticated}
        />
      )}
    </div>
  );
}
