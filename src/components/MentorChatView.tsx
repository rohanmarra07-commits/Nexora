import { useEffect, useRef, useState } from 'react';
import { Bot, Send, Sparkles, Trash2, User } from 'lucide-react';
import { clearMentorChat, sendMentorMessage } from '../api/client';
import { MentorMessage, UserProfile } from '../types/nexora';

interface MentorChatViewProps {
  user: UserProfile;
  onUserUpdated: (user: UserProfile) => void;
  compact?: boolean;
  onNavigateModule?: (tab: string) => void;
}

const CONTEXT_OPTIONS = [
  'General Strategy',
  'Financial Literacy',
  'Stock Market & Paper Trading',
  'Entrepreneurship & Pricing',
  'Tech & Digital Skills',
  'Career Roadmap',
];

const STARTER_PROMPTS = [
  'How should a beginner split ₹10,000 monthly between emergency savings and index investing?',
  'Review my current paper trading risk discipline and suggest 2 habits to improve.',
  'How do interest rate hikes impact tech startups and equity valuations?',
  'Help me pick a 90-day roadmap between FinTech Engineering and Equity Research.',
];

function renderInlineBold(text: string) {
  const segments = text.split(/(\*\*[^*]+\*\*)/g);
  return segments.map((seg, i) => {
    if (seg.startsWith('**') && seg.endsWith('**') && seg.length > 4) {
      return (
        <strong key={i} className="font-semibold text-white">
          {seg.slice(2, -2)}
        </strong>
      );
    }
    if (seg.startsWith('*') && seg.endsWith('*') && seg.length > 2) {
      return (
        <em key={i} className="italic text-slate-300">
          {seg.slice(1, -1)}
        </em>
      );
    }
    return <span key={i}>{seg}</span>;
  });
}

function renderSafeParagraphs(text: string) {
  const lines = text.split('\n');
  return (
    <div className="space-y-1.5 text-xs leading-relaxed">
      {lines.map((line, idx) => {
        const trimmed = line.trim();
        if (!trimmed) {
          return <div key={idx} className="h-1" />;
        }
        const isBullet = trimmed.startsWith('* ') || trimmed.startsWith('- ');
        const content = isBullet ? trimmed.slice(2) : trimmed;
        return (
          <p key={idx} className={isBullet ? 'pl-3 relative' : undefined}>
            {isBullet && <span className="absolute left-0 text-blue-400">•</span>}
            {renderInlineBold(content)}
          </p>
        );
      })}
    </div>
  );
}

export function MentorChatView({
  user,
  onUserUpdated,
  compact = false,
  onNavigateModule,
}: MentorChatViewProps) {
  const [contextModule, setContextModule] = useState<string>(CONTEXT_OPTIONS[0]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [clearing, setClearing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const endRef = useRef<HTMLDivElement | null>(null);

  const messages: MentorMessage[] = user.mentorChatHistory ?? [];

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length, sending]);

  async function submitMessage(textToSend: string) {
    const trimmed = textToSend.trim();
    if (trimmed.length < 2 || sending) return;
    setError(null);
    setSending(true);
    try {
      const res = await sendMentorMessage({ message: trimmed, contextModule });
      onUserUpdated(res.user);
      setInput('');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unable to reach your Personal Mentor right now.');
    } finally {
      setSending(false);
    }
  }

  async function handleFormSubmit(e: React.FormEvent) {
    e.preventDefault();
    await submitMessage(input);
  }

  async function handleClearHistory() {
    if (clearing || messages.length === 0) return;
    setError(null);
    setClearing(true);
    try {
      const res = await clearMentorChat();
      onUserUpdated(res.user);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unable to clear chat history.');
    } finally {
      setClearing(false);
    }
  }

  return (
    <div className={compact ? 'flex h-full flex-col' : 'space-y-6'}>
      {!compact && (
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-800 pb-5">
          <div>
            <p className="text-xs font-medium text-blue-400">
              Context-Aware Guidance · {user.preferences.experienceLevel} Track · +10 XP per exchange
            </p>
            <h1 className="mt-1 font-display text-2xl font-bold text-white sm:text-3xl">
              NEXORA Personal Mentor
            </h1>
            <p className="mt-1 max-w-2xl text-sm text-slate-400">
              Ask about budgeting, compounding, paper trading risk, venture unit economics, macro news, or career planning.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            {onNavigateModule && (
              <button
                type="button"
                onClick={() => onNavigateModule('careers')}
                className="rounded-lg border border-slate-700 bg-[#11192B] px-3.5 py-2 text-xs font-medium text-slate-200 hover:border-blue-500 hover:text-white whitespace-nowrap"
              >
                Explore Career PDFs
              </button>
            )}
            <button
              type="button"
              onClick={handleClearHistory}
              disabled={clearing || messages.length === 0}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-[#11192B] px-3.5 py-2 text-xs font-medium text-slate-300 hover:border-red-500/60 hover:text-red-300 disabled:opacity-40 whitespace-nowrap"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Clear Thread</span>
            </button>
          </div>
        </div>
      )}

      <div
        className={`flex flex-col rounded-xl border border-slate-800 bg-[#11192B] ${
          compact ? 'flex-1 min-h-0' : 'h-[calc(100vh-16rem)] min-h-[520px]'
        }`}
      >
        {/* Top Context Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 px-4 py-3">
          <div className="flex items-center gap-2 text-xs text-slate-300">
            <Bot className="h-4 w-4 text-blue-400 shrink-0" aria-hidden="true" />
            <span className="font-medium text-white">Mentor Focus</span>
            <span className="text-slate-500">·</span>
            <span className="text-slate-400">{user.progress.completedLessonIds.length} lessons synced</span>
          </div>

          <div className="flex items-center gap-2">
            <label htmlFor={compact ? 'drawer-mentor-ctx' : 'main-mentor-ctx'} className="sr-only">
              Mentor context topic
            </label>
            <select
              id={compact ? 'drawer-mentor-ctx' : 'main-mentor-ctx'}
              value={contextModule}
              onChange={(e) => setContextModule(e.target.value)}
              className="rounded-lg border border-slate-700 bg-[#0B111E] px-2.5 py-1.5 text-xs text-slate-200 focus:border-blue-500 focus:outline-none"
            >
              {CONTEXT_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
            {compact && messages.length > 0 && (
              <button
                type="button"
                onClick={handleClearHistory}
                disabled={clearing}
                aria-label="Clear mentor thread"
                className="rounded-lg border border-slate-700 bg-[#0B111E] p-1.5 text-slate-400 hover:border-red-500/60 hover:text-red-300"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Message List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.length === 0 ? (
            <div className="flex h-full flex-col justify-center py-6">
              <div className="mx-auto max-w-xl text-center">
                <Sparkles className="mx-auto h-6 w-6 text-blue-400" aria-hidden="true" />
                <h2 className="mt-2 font-display text-base font-semibold text-white">
                  Ask your Personal Financial &amp; Career Mentor
                </h2>
                <p className="mt-1 text-xs text-slate-400">
                  Personalized to your {user.preferences.experienceLevel} level, {user.preferences.learningGoals.length} learning
                  goals, and virtual portfolio state. Educational guidance only—never personalized investment advice.
                </p>

                <div className="mt-5 grid grid-cols-1 gap-2 text-left sm:grid-cols-2">
                  {STARTER_PROMPTS.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      disabled={sending}
                      onClick={() => submitMessage(prompt)}
                      className="rounded-lg border border-slate-800 bg-[#0B111E] p-3 text-xs leading-relaxed text-slate-300 transition-colors hover:border-blue-500/70 hover:text-white"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            messages.map((msg) => {
              const isUser = msg.role === 'user';
              return (
                <div key={msg.id} className={`flex gap-3 ${isUser ? 'justify-end' : 'justify-start'}`}>
                  {!isUser && (
                    <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-blue-500/40 bg-blue-950/50 text-blue-400">
                      <Bot className="h-3.5 w-3.5" aria-hidden="true" />
                    </div>
                  )}
                  <div
                    className={`max-w-[85%] rounded-xl px-4 py-3 ${
                      isUser
                        ? 'bg-blue-600 text-white'
                        : 'border border-slate-800 bg-[#0B111E] text-slate-200'
                    }`}
                  >
                    <p
                      className={`mb-1 text-[10px] font-medium ${
                        isUser ? 'text-blue-100' : 'text-slate-400'
                      }`}
                    >
                      {isUser ? user.name.split(' ')[0] : 'NEXORA Mentor'}
                      {msg.contextModule ? ` · ${msg.contextModule}` : ''}
                    </p>
                    {renderSafeParagraphs(msg.content)}
                  </div>
                  {isUser && (
                    <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-slate-700 bg-[#0B111E] text-slate-300">
                      <User className="h-3.5 w-3.5" aria-hidden="true" />
                    </div>
                  )}
                </div>
              );
            })
          )}

          {sending && (
            <div className="flex gap-3 justify-start">
              <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-blue-500/40 bg-blue-950/50 text-blue-400">
                <Bot className="h-3.5 w-3.5" aria-hidden="true" />
              </div>
              <div className="rounded-xl border border-slate-800 bg-[#0B111E] px-4 py-3 text-xs text-slate-400">
                Analyzing your question and learning context...
              </div>
            </div>
          )}

          <div ref={endRef} />
        </div>

        {/* Error Banner */}
        {error && (
          <div className="mx-4 mb-3 rounded-lg border border-red-500/40 bg-red-950/40 px-3.5 py-2.5 text-xs text-red-200">
            <p className="font-medium text-red-100">Mentor Unavailable</p>
            <p className="mt-0.5">{error}</p>
          </div>
        )}

        {/* Composer */}
        <form onSubmit={handleFormSubmit} className="border-t border-slate-800 p-3.5">
          <div className="flex gap-2.5">
            <label htmlFor={compact ? 'drawer-mentor-input' : 'main-mentor-input'} className="sr-only">
              Message NEXORA Personal Mentor
            </label>
            <input
              id={compact ? 'drawer-mentor-input' : 'main-mentor-input'}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about compounding, risk limits, pricing, or career paths..."
              disabled={sending}
              className="min-w-0 flex-1 rounded-lg border border-slate-700 bg-[#0B111E] px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:border-blue-500 focus:outline-none disabled:opacity-60"
            />
            <button
              type="submit"
              disabled={sending || input.trim().length < 2}
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-blue-500 disabled:opacity-50 whitespace-nowrap shrink-0"
            >
              <Send className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{sending ? 'Sending...' : 'Ask'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
