import { useState } from 'react';
import { Eye, EyeOff, KeyRound, ShieldCheck, X } from 'lucide-react';
import {
  apiRequest,
  confirmPasswordReset,
  loginAccount,
  registerAccount,
  requestPasswordReset,
  startDemoSession,
} from '../api/client';
import { AgeBracket, LessonLevel, UserProfile } from '../types/nexora';

interface AuthAndOnboardingModalProps {
  initialMode: 'login' | 'register' | 'onboarding';
  existingUser: UserProfile | null;
  onClose: () => void;
  onAuthenticated: (token: string | null, user: UserProfile) => void;
}

const GOAL_OPTIONS = [
  'Personal Budgeting & Saving',
  'Stock Market Investing',
  'Paper Trading Practice',
  'Startup & Business Building',
  'Coding & Digital Products',
  'Global Macro & Geopolitics',
];

function evaluatePasswordStrength(pw: string): { label: string; colorClass: string; score: number } {
  if (!pw) return { label: '', colorClass: 'text-slate-400', score: 0 };
  let score = 0;
  if (pw.length >= 6) score += 1;
  if (pw.length >= 10) score += 1;
  if (/[0-9]/.test(pw) && /[a-zA-Z]/.test(pw)) score += 1;
  if (/[^a-zA-Z0-9]/.test(pw) || (/[a-z]/.test(pw) && /[A-Z]/.test(pw))) score += 1;

  if (score <= 1) return { label: 'Weak (use 8+ chars with letters & numbers)', colorClass: 'text-red-400', score };
  if (score === 2) return { label: 'Fair', colorClass: 'text-amber-400', score };
  if (score === 3) return { label: 'Strong', colorClass: 'text-emerald-400', score };
  return { label: 'Very Strong', colorClass: 'text-emerald-400', score };
}

export function AuthAndOnboardingModal({
  initialMode,
  existingUser,
  onClose,
  onAuthenticated,
}: AuthAndOnboardingModalProps) {
  const [mode, setMode] = useState<'login' | 'register' | 'forgot' | 'onboarding'>(initialMode);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);

  // Forgot / Reset password state
  const [resetRequested, setResetRequested] = useState(false);
  const [resetCode, setResetCode] = useState('');
  const [codePreview, setCodePreview] = useState<string | null>(null);
  const [newPassword, setNewPassword] = useState('');

  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  // Onboarding fields
  const [ageBracket, setAgeBracket] = useState<AgeBracket>(existingUser?.preferences.ageBracket ?? '18-24');
  const [parentalConsent, setParentalConsent] = useState<boolean>(
    existingUser?.preferences.parentalConsentConfirmed ?? false
  );
  const [guardianEmail, setGuardianEmail] = useState(existingUser?.preferences.guardianEmail ?? '');
  const [experienceLevel, setExperienceLevel] = useState<LessonLevel>(
    existingUser?.preferences.experienceLevel ?? 'Beginner'
  );
  const [selectedGoals, setSelectedGoals] = useState<string[]>(
    existingUser?.preferences.learningGoals ?? ['Personal Budgeting & Saving', 'Stock Market Investing']
  );
  const [startingCapital, setStartingCapital] = useState<number>(
    existingUser?.paperTrading.startingCapital ?? 1000000
  );
  const [privacyHide, setPrivacyHide] = useState<boolean>(
    existingUser?.preferences.privacyHideFromLeaderboard ?? false
  );

  const isMinor = ageBracket === '13-15' || ageBracket === '16-17';
  const pwStrength = evaluatePasswordStrength(mode === 'forgot' ? newPassword : password);

  async function handleAuthSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setNotice(null);

    if (mode === 'register' && password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setBusy(true);
    try {
      if (mode === 'register') {
        const res = await registerAccount({ name, email, password, rememberMe });
        onAuthenticated(res.token, res.user);
        setMode('onboarding');
      } else {
        const res = await loginAccount({ email, password, rememberMe });
        onAuthenticated(res.token, res.user);
        if (!res.user.preferences.onboardingCompleted) {
          setMode('onboarding');
        } else {
          onClose();
        }
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setBusy(false);
    }
  }

  async function handleRequestReset(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setNotice(null);
    setBusy(true);
    try {
      const res = await requestPasswordReset(email);
      setResetRequested(true);
      setCodePreview(res.verificationCodePreview ?? null);
      setNotice(res.message);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unable to send recovery code.');
    } finally {
      setBusy(false);
    }
  }

  async function handleConfirmReset(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setNotice(null);
    if (newPassword !== confirmPassword) {
      setError('New passwords do not match.');
      return;
    }
    setBusy(true);
    try {
      const res = await confirmPasswordReset({ email, code: resetCode, newPassword });
      onAuthenticated(res.token, res.user);
      if (!res.user.preferences.onboardingCompleted) {
        setMode('onboarding');
      } else {
        onClose();
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unable to reset password.');
    } finally {
      setBusy(false);
    }
  }

  async function handleDemoEntry() {
    setError(null);
    setBusy(true);
    try {
      const res = await startDemoSession();
      onAuthenticated(res.token, res.user);
      onClose();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unable to start demo session.');
    } finally {
      setBusy(false);
    }
  }

  function toggleGoal(goal: string) {
    setSelectedGoals((prev) =>
      prev.includes(goal) ? prev.filter((g) => g !== goal) : prev.length < 5 ? [...prev, goal] : prev
    );
  }

  async function handleOnboardingSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (isMinor && !parentalConsent) {
      setError('Learners under 18 require parent or guardian consent confirmation.');
      return;
    }
    if (isMinor && !guardianEmail.includes('@')) {
      setError('Please enter a parent or guardian contact email for safety verification.');
      return;
    }
    if (selectedGoals.length === 0) {
      setError('Select at least one learning focus.');
      return;
    }

    setBusy(true);
    try {
      const res = await apiRequest<{ user: UserProfile }>('/api/profile/preferences', {
        method: 'PATCH',
        body: JSON.stringify({
          ageBracket,
          parentalConsentConfirmed: isMinor ? parentalConsent : true,
          guardianEmail: isMinor ? guardianEmail : undefined,
          learningGoals: selectedGoals,
          experienceLevel,
          privacyHideFromLeaderboard: privacyHide,
          startingCapital,
          onboardingCompleted: true,
        }),
      });
      onAuthenticated(null, res.user);
      onClose();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Could not save preferences.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
    >
      <div className="relative max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-xl border border-slate-800 bg-[#11192B] p-6 shadow-2xl">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close authentication modal"
          className="absolute right-4 top-4 rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>

        {mode === 'forgot' ? (
          <>
            <div className="flex items-center gap-2 text-xs font-medium text-blue-400">
              <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
              <span>NEXORA Account Recovery</span>
            </div>
            <h2 id="auth-modal-title" className="mt-1 font-display text-2xl font-bold text-white">
              Reset your password
            </h2>
            <p className="mt-1.5 text-sm text-slate-400">
              Generate a 6-digit verification code to set a new password and invalidate older sessions.
            </p>

            {error && (
              <div className="mt-4 rounded-lg border border-red-500/40 bg-red-950/40 px-3.5 py-2.5 text-xs text-red-200">
                {error}
              </div>
            )}
            {notice && (
              <div className="mt-4 rounded-lg border border-emerald-500/40 bg-emerald-950/30 px-3.5 py-2.5 text-xs text-emerald-200">
                <p>{notice}</p>
                {codePreview && (
                  <p className="mt-1.5 font-mono text-sm font-semibold text-white">
                    Verification Code: {codePreview}
                  </p>
                )}
              </div>
            )}

            {!resetRequested ? (
              <form onSubmit={handleRequestReset} className="mt-5 space-y-4">
                <div>
                  <label htmlFor="forgot-email" className="block text-xs font-medium text-slate-300">
                    Registered Email Address
                  </label>
                  <input
                    id="forgot-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="learner@example.com"
                    className="mt-1.5 w-full rounded-lg border border-slate-700 bg-[#0B111E] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-blue-500 focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  disabled={busy}
                  className="w-full rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-500 disabled:opacity-60"
                >
                  {busy ? 'Generating Code...' : 'Request Recovery Code'}
                </button>
              </form>
            ) : (
              <form onSubmit={handleConfirmReset} className="mt-5 space-y-4">
                <div>
                  <label htmlFor="reset-code" className="block text-xs font-medium text-slate-300">
                    6-Digit Verification Code
                  </label>
                  <input
                    id="reset-code"
                    type="text"
                    required
                    value={resetCode}
                    onChange={(e) => setResetCode(e.target.value)}
                    placeholder="Enter 6-digit code"
                    className="mt-1.5 w-full rounded-lg border border-slate-700 bg-[#0B111E] px-3.5 py-2.5 font-mono text-sm text-white placeholder-slate-500 focus:border-blue-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="reset-new-pw" className="block text-xs font-medium text-slate-300">
                    New Password
                  </label>
                  <div className="relative mt-1.5">
                    <input
                      id="reset-new-pw"
                      type={showPassword ? 'text' : 'password'}
                      required
                      minLength={6}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="At least 6 characters"
                      className="w-full rounded-lg border border-slate-700 bg-[#0B111E] px-3.5 py-2.5 pr-10 text-sm text-white placeholder-slate-500 focus:border-blue-500 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                  {pwStrength.label && (
                    <p className={`mt-1 text-[11px] ${pwStrength.colorClass}`}>Strength: {pwStrength.label}</p>
                  )}
                </div>
                <div>
                  <label htmlFor="reset-confirm-pw" className="block text-xs font-medium text-slate-300">
                    Confirm New Password
                  </label>
                  <input
                    id="reset-confirm-pw"
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={6}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Repeat new password"
                    className="mt-1.5 w-full rounded-lg border border-slate-700 bg-[#0B111E] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-blue-500 focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  disabled={busy}
                  className="w-full rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-500 disabled:opacity-60"
                >
                  {busy ? 'Resetting...' : 'Reset Password & Sign In'}
                </button>
              </form>
            )}

            <button
              type="button"
              onClick={() => {
                setMode('login');
                setResetRequested(false);
                setCodePreview(null);
                setError(null);
                setNotice(null);
              }}
              className="mt-4 w-full text-center text-xs font-medium text-slate-400 hover:text-white"
            >
              ← Back to Sign In
            </button>
          </>
        ) : mode !== 'onboarding' ? (
          <>
            <p className="text-xs font-medium text-blue-400">NEXORA Account Access</p>
            <h2 id="auth-modal-title" className="mt-1 font-display text-2xl font-bold text-white">
              {mode === 'register' ? 'Create your learner profile' : 'Sign in to NEXORA'}
            </h2>
            <p className="mt-1.5 text-sm text-slate-400">
              Synchronize lesson progress, paper trading portfolios, mentor history, and projects across sessions.
            </p>

            <div className="mt-5 flex gap-1 rounded-lg bg-[#0B111E] p-1">
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setError(null);
                  setNotice(null);
                }}
                className={`flex-1 rounded-md py-2 text-xs font-medium transition-colors ${
                  mode === 'login' ? 'bg-slate-800 text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('register');
                  setError(null);
                  setNotice(null);
                }}
                className={`flex-1 rounded-md py-2 text-xs font-medium transition-colors ${
                  mode === 'register' ? 'bg-slate-800 text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                Create Account
              </button>
            </div>

            {error && (
              <div className="mt-4 rounded-lg border border-red-500/40 bg-red-950/40 px-3.5 py-2.5 text-xs text-red-200">
                {error}
              </div>
            )}

            <form onSubmit={handleAuthSubmit} className="mt-5 space-y-4">
              {mode === 'register' && (
                <div>
                  <label htmlFor="auth-name" className="block text-xs font-medium text-slate-300">
                    Full Name
                  </label>
                  <input
                    id="auth-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Rohan Sharma"
                    className="mt-1.5 w-full rounded-lg border border-slate-700 bg-[#0B111E] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-blue-500 focus:outline-none"
                  />
                </div>
              )}

              <div>
                <label htmlFor="auth-email" className="block text-xs font-medium text-slate-300">
                  Email Address
                </label>
                <input
                  id="auth-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="learner@example.com"
                  className="mt-1.5 w-full rounded-lg border border-slate-700 bg-[#0B111E] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-blue-500 focus:outline-none"
                />
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <label htmlFor="auth-password" className="block text-xs font-medium text-slate-300">
                    Password
                  </label>
                  {mode === 'login' && (
                    <button
                      type="button"
                      onClick={() => {
                        setMode('forgot');
                        setError(null);
                        setNotice(null);
                        setConfirmPassword('');
                      }}
                      className="text-[11px] font-medium text-blue-400 hover:text-blue-300"
                    >
                      Forgot password?
                    </button>
                  )}
                </div>
                <div className="relative mt-1.5">
                  <input
                    id="auth-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="At least 6 characters"
                    className="w-full rounded-lg border border-slate-700 bg-[#0B111E] px-3.5 py-2.5 pr-10 text-sm text-white placeholder-slate-500 focus:border-blue-500 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                {mode === 'register' && pwStrength.label && (
                  <p className={`mt-1 text-[11px] ${pwStrength.colorClass}`}>Strength: {pwStrength.label}</p>
                )}
              </div>

              {mode === 'register' && (
                <div>
                  <label htmlFor="auth-confirm-password" className="block text-xs font-medium text-slate-300">
                    Confirm Password
                  </label>
                  <input
                    id="auth-confirm-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={6}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter your password"
                    className="mt-1.5 w-full rounded-lg border border-slate-700 bg-[#0B111E] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-blue-500 focus:outline-none"
                  />
                </div>
              )}

              <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-600 bg-[#0B111E] accent-blue-600"
                />
                <span>Keep me signed in across browser reloads (7 days)</span>
              </label>

              <button
                type="submit"
                disabled={busy}
                className="w-full rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-500 disabled:opacity-60"
              >
                {busy ? 'Authenticating...' : mode === 'register' ? 'Create Account & Personalize' : 'Sign In'}
              </button>
            </form>

            <div className="mt-5 border-t border-slate-800 pt-4">
              <button
                type="button"
                disabled={busy}
                onClick={handleDemoEntry}
                className="w-full rounded-lg border border-slate-700 bg-slate-900/70 px-4 py-2.5 text-xs font-medium text-slate-200 transition-colors hover:border-slate-500 hover:text-white"
              >
                Continue Instantly as Demo Learner (₹10,00,000 Sandbox)
              </button>
            </div>
          </>
        ) : (
          <>
            <p className="text-xs font-medium text-blue-400">Age-Appropriate Personalization</p>
            <h2 id="auth-modal-title" className="mt-1 font-display text-2xl font-bold text-white">
              Configure your NEXORA path
            </h2>
            <p className="mt-1.5 text-sm text-slate-400">
              Tailor curriculum depth, paper trading starting balance, and privacy safeguards.
            </p>

            {error && (
              <div className="mt-4 rounded-lg border border-red-500/40 bg-red-950/40 px-3.5 py-2.5 text-xs text-red-200">
                {error}
              </div>
            )}

            <form onSubmit={handleOnboardingSubmit} className="mt-5 space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="onb-age" className="block text-xs font-medium text-slate-300">
                    Age Group
                  </label>
                  <select
                    id="onb-age"
                    value={ageBracket}
                    onChange={(e) => setAgeBracket(e.target.value as AgeBracket)}
                    className="mt-1.5 w-full rounded-lg border border-slate-700 bg-[#0B111E] px-3 py-2.5 text-sm text-white focus:border-blue-500 focus:outline-none"
                  >
                    <option value="13-15">13 – 15 years (Teen Foundation)</option>
                    <option value="16-17">16 – 17 years (Pre-University)</option>
                    <option value="18-24">18 – 24 years (Young Adult)</option>
                    <option value="25+">25+ years (Adult Builder)</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="onb-exp" className="block text-xs font-medium text-slate-300">
                    Current Experience
                  </label>
                  <select
                    id="onb-exp"
                    value={experienceLevel}
                    onChange={(e) => setExperienceLevel(e.target.value as LessonLevel)}
                    className="mt-1.5 w-full rounded-lg border border-slate-700 bg-[#0B111E] px-3 py-2.5 text-sm text-white focus:border-blue-500 focus:outline-none"
                  >
                    <option value="Beginner">Beginner (Starting fresh)</option>
                    <option value="Intermediate">Intermediate (Know basics)</option>
                    <option value="Advanced">Advanced (Deep analysis)</option>
                  </select>
                </div>
              </div>

              {isMinor && (
                <div className="rounded-lg border border-amber-500/40 bg-amber-950/30 p-4 space-y-3">
                  <div className="flex items-start gap-2.5">
                    <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" aria-hidden="true" />
                    <p className="text-xs leading-relaxed text-amber-100">
                      Under-18 Safety Gate: NEXORA protects minor privacy and provides strictly virtual simulations.
                      Please confirm guardian awareness below.
                    </p>
                  </div>
                  <div>
                    <label htmlFor="guardian-email" className="block text-xs font-medium text-slate-300">
                      Parent / Guardian Contact Email
                    </label>
                    <input
                      id="guardian-email"
                      type="email"
                      value={guardianEmail}
                      onChange={(e) => setGuardianEmail(e.target.value)}
                      placeholder="parent@example.com"
                      className="mt-1 w-full rounded-lg border border-slate-700 bg-[#0B111E] px-3 py-2 text-sm text-white focus:border-blue-500 focus:outline-none"
                    />
                  </div>
                  <label className="flex items-center gap-2 text-xs text-slate-200 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={parentalConsent}
                      onChange={(e) => setParentalConsent(e.target.checked)}
                      className="h-4 w-4 rounded border-slate-600 bg-[#0B111E] text-blue-600"
                    />
                    <span>I confirm my parent or legal guardian has reviewed and approved my participation.</span>
                  </label>
                </div>
              )}

              <div>
                <p className="text-xs font-medium text-slate-300">Primary Learning Goals (Select 1–5)</p>
                <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {GOAL_OPTIONS.map((goal) => {
                    const active = selectedGoals.includes(goal);
                    return (
                      <button
                        key={goal}
                        type="button"
                        onClick={() => toggleGoal(goal)}
                        className={`rounded-lg border px-3 py-2 text-left text-xs transition-colors ${
                          active
                            ? 'border-blue-500 bg-blue-950/50 text-white'
                            : 'border-slate-800 bg-[#0B111E] text-slate-400 hover:border-slate-700 hover:text-slate-200'
                        }`}
                      >
                        {goal}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label htmlFor="onb-cap" className="block text-xs font-medium text-slate-300">
                  Initial Virtual Paper Trading Capital (INR)
                </label>
                <select
                  id="onb-cap"
                  value={startingCapital}
                  onChange={(e) => setStartingCapital(Number(e.target.value))}
                  className="mt-1.5 w-full rounded-lg border border-slate-700 bg-[#0B111E] px-3 py-2.5 text-sm text-white font-mono focus:border-blue-500 focus:outline-none"
                >
                  <option value={500000}>₹5,00,000 (Starter Sandbox)</option>
                  <option value={1000000}>₹10,00,000 (Standard Recommended)</option>
                  <option value={2500000}>₹25,00,000 (Multi-Asset Lab)</option>
                </select>
              </div>

              <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={privacyHide}
                  onChange={(e) => setPrivacyHide(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-600 bg-[#0B111E] text-blue-600"
                />
                <span>Hide my real name on public community leaderboards (Privacy Mode)</span>
              </label>

              <button
                type="submit"
                disabled={busy}
                className="w-full rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-500 disabled:opacity-60"
              >
                {busy ? 'Saving Setup...' : 'Save & Open Workspace'}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
