import { useState } from 'react';
import { Eye, EyeOff, Lock, ShieldCheck, UserCheck } from 'lucide-react';
import { apiRequest, changePassword, setSessionToken } from '../api/client';
import { AgeBracket, Lesson, LessonLevel, UserProfile } from '../types/nexora';

interface AccountSettingsViewProps {
  user: UserProfile;
  lessons: Lesson[];
  onUserUpdated: (user: UserProfile) => void;
  onSignOut: (everywhere?: boolean) => void;
}

export function AccountSettingsView({
  user,
  lessons,
  onUserUpdated,
  onSignOut,
}: AccountSettingsViewProps) {
  const [name, setName] = useState(user.name);
  const [ageBracket, setAgeBracket] = useState<AgeBracket>(user.preferences.ageBracket);
  const [experienceLevel, setExperienceLevel] = useState<LessonLevel>(user.preferences.experienceLevel);
  const [guardianEmail, setGuardianEmail] = useState(user.preferences.guardianEmail ?? '');
  const [parentalConsent, setParentalConsent] = useState(user.preferences.parentalConsentConfirmed);
  const [privacyHide, setPrivacyHide] = useState(user.preferences.privacyHideFromLeaderboard);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Change password state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [showPasswords, setShowPasswords] = useState(false);
  const [pwBusy, setPwBusy] = useState(false);
  const [pwNotice, setPwNotice] = useState<string | null>(null);
  const [pwError, setPwError] = useState<string | null>(null);

  const isMinor = ageBracket === '13-15' || ageBracket === '16-17';

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setNotice(null);
    setError(null);
    try {
      const res = await apiRequest<{ user: UserProfile }>('/api/profile/preferences', {
        method: 'PATCH',
        body: JSON.stringify({
          name,
          ageBracket,
          experienceLevel,
          guardianEmail: isMinor ? guardianEmail : undefined,
          parentalConsentConfirmed: isMinor ? parentalConsent : true,
          privacyHideFromLeaderboard: privacyHide,
          onboardingCompleted: true,
        }),
      });
      onUserUpdated(res.user);
      setNotice('Profile and privacy preferences updated.');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unable to save settings.');
    }
  }

  async function handlePasswordUpdate(e: React.FormEvent) {
    e.preventDefault();
    setPwError(null);
    setPwNotice(null);
    if (newPassword !== confirmNewPassword) {
      setPwError('New passwords do not match.');
      return;
    }
    setPwBusy(true);
    try {
      const res = await changePassword({ currentPassword, newPassword });
      setSessionToken(res.token);
      onUserUpdated(res.user);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmNewPassword('');
      setPwNotice('Password updated and previous device sessions revoked.');
    } catch (err: unknown) {
      setPwError(err instanceof Error ? err.message : 'Unable to update password.');
    } finally {
      setPwBusy(false);
    }
  }

  const completedLessons = lessons.filter((l) => user.progress.completedLessonIds.includes(l.id));

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-6">
        <div>
          <p className="text-xs font-medium text-blue-400">Account, Privacy &amp; Learning History</p>
          <h1 className="mt-1 font-display text-2xl font-bold text-white sm:text-3xl">Profile &amp; Settings</h1>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => onSignOut(true)}
            className="rounded-lg border border-slate-700 bg-[#11192B] px-4 py-2 text-xs font-medium text-slate-300 hover:border-amber-500 hover:text-amber-300 whitespace-nowrap"
          >
            Sign Out Everywhere
          </button>
          <button
            type="button"
            onClick={() => onSignOut(false)}
            className="rounded-lg border border-slate-700 bg-[#11192B] px-4 py-2 text-xs font-medium text-slate-200 hover:border-red-500 hover:text-red-300 whitespace-nowrap"
          >
            Sign Out
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <form onSubmit={handleSave} className="space-y-4 rounded-xl border border-slate-800 bg-[#11192B] p-6 lg:col-span-6">
          <div className="flex items-center gap-2 text-blue-400">
            <UserCheck className="h-4 w-4" aria-hidden="true" />
            <h2 className="font-display text-lg font-semibold text-white">Learner Preferences &amp; Privacy</h2>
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
            <label htmlFor="set-name" className="block text-xs text-slate-300">
              Display Name
            </label>
            <input
              id="set-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-700 bg-[#0B111E] px-3 py-2 text-xs text-white"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="set-age" className="block text-xs text-slate-300">
                Age Bracket
              </label>
              <select
                id="set-age"
                value={ageBracket}
                onChange={(e) => setAgeBracket(e.target.value as AgeBracket)}
                className="mt-1 w-full rounded-lg border border-slate-700 bg-[#0B111E] px-3 py-2 text-xs text-white"
              >
                <option value="13-15">13–15</option>
                <option value="16-17">16–17</option>
                <option value="18-24">18–24</option>
                <option value="25+">25+</option>
              </select>
            </div>
            <div>
              <label htmlFor="set-exp" className="block text-xs text-slate-300">
                Experience Level
              </label>
              <select
                id="set-exp"
                value={experienceLevel}
                onChange={(e) => setExperienceLevel(e.target.value as LessonLevel)}
                className="mt-1 w-full rounded-lg border border-slate-700 bg-[#0B111E] px-3 py-2 text-xs text-white"
              >
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>
            </div>
          </div>

          {isMinor && (
            <div className="space-y-2.5 rounded-lg border border-amber-500/40 bg-amber-950/20 p-4">
              <div className="flex items-center gap-2 text-xs font-medium text-amber-300">
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                <span>Minor Privacy &amp; Parental Consent</span>
              </div>
              <input
                type="email"
                value={guardianEmail}
                onChange={(e) => setGuardianEmail(e.target.value)}
                placeholder="Parent / Guardian Email"
                className="w-full rounded-lg border border-slate-700 bg-[#0B111E] px-3 py-2 text-xs text-white"
              />
              <label className="flex items-center gap-2 text-xs text-slate-200 cursor-pointer">
                <input
                  type="checkbox"
                  checked={parentalConsent}
                  onChange={(e) => setParentalConsent(e.target.checked)}
                  className="accent-blue-500"
                />
                <span>Parental/guardian consent confirmed</span>
              </label>
            </div>
          )}

          <label className="flex items-center gap-2.5 text-xs text-slate-200 cursor-pointer">
            <input
              type="checkbox"
              checked={privacyHide}
              onChange={(e) => setPrivacyHide(e.target.checked)}
              className="accent-blue-500"
            />
            <span>Hide my name on public leaderboards &amp; feedback posts (Privacy Mode)</span>
          </label>

          <button
            type="submit"
            className="rounded-lg bg-blue-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-blue-500"
          >
            Save Preferences
          </button>
        </form>

        {/* Password & Session Security */}
        <form
          onSubmit={handlePasswordUpdate}
          className="space-y-4 rounded-xl border border-slate-800 bg-[#11192B] p-6 lg:col-span-6"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-blue-400">
              <Lock className="h-4 w-4" aria-hidden="true" />
              <h2 className="font-display text-lg font-semibold text-white">Security &amp; Password</h2>
            </div>
            <button
              type="button"
              onClick={() => setShowPasswords((v) => !v)}
              className="inline-flex items-center gap-1 text-xs text-slate-400 hover:text-white"
            >
              {showPasswords ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
              <span>{showPasswords ? 'Hide' : 'Show'}</span>
            </button>
          </div>

          <p className="text-xs text-slate-400">
            Active sessions persist securely across reloads via HttpOnly cookies. Changing your password revokes older sessions everywhere.
          </p>

          {pwError && (
            <div className="rounded-lg border border-red-500/40 bg-red-950/40 p-3 text-xs text-red-200">{pwError}</div>
          )}
          {pwNotice && (
            <div className="rounded-lg border border-emerald-500/40 bg-emerald-950/30 p-3 text-xs text-emerald-200">
              {pwNotice}
            </div>
          )}

          <div>
            <label htmlFor="sec-curr-pw" className="block text-xs text-slate-300">
              Current Password
            </label>
            <input
              id="sec-curr-pw"
              type={showPasswords ? 'text' : 'password'}
              required
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              placeholder="Enter current password"
              className="mt-1 w-full rounded-lg border border-slate-700 bg-[#0B111E] px-3 py-2 text-xs text-white"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="sec-new-pw" className="block text-xs text-slate-300">
                New Password
              </label>
              <input
                id="sec-new-pw"
                type={showPasswords ? 'text' : 'password'}
                required
                minLength={6}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="At least 6 characters"
                className="mt-1 w-full rounded-lg border border-slate-700 bg-[#0B111E] px-3 py-2 text-xs text-white"
              />
            </div>
            <div>
              <label htmlFor="sec-conf-pw" className="block text-xs text-slate-300">
                Confirm New Password
              </label>
              <input
                id="sec-conf-pw"
                type={showPasswords ? 'text' : 'password'}
                required
                minLength={6}
                value={confirmNewPassword}
                onChange={(e) => setConfirmNewPassword(e.target.value)}
                placeholder="Repeat new password"
                className="mt-1 w-full rounded-lg border border-slate-700 bg-[#0B111E] px-3 py-2 text-xs text-white"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={pwBusy}
            className="rounded-lg border border-slate-700 bg-[#0B111E] px-5 py-2.5 text-xs font-semibold text-white hover:border-blue-500 disabled:opacity-50"
          >
            {pwBusy ? 'Updating Password...' : 'Update Password'}
          </button>
        </form>

        <section className="rounded-xl border border-slate-800 bg-[#11192B] p-6 lg:col-span-12">
          <h2 className="font-display text-lg font-semibold text-white">Completed Learning History</h2>
          <p className="mt-1 text-xs text-slate-400">
            Account Email: {user.email} · Role: {user.role}
          </p>

          <div className="mt-4 grid grid-cols-1 gap-2.5 md:grid-cols-2">
            {completedLessons.length > 0 ? (
              completedLessons.map((l) => (
                <div
                  key={l.id}
                  className="flex items-center justify-between rounded-lg border border-slate-800 bg-[#0B111E] px-4 py-3 text-xs"
                >
                  <div>
                    <p className="font-medium text-white">{l.title}</p>
                    <p className="text-[11px] text-slate-400">
                      {l.category} · {l.level}
                    </p>
                  </div>
                  <span className="font-mono text-emerald-400 tabular-nums">
                    Quiz {user.progress.quizScores[l.id] ?? 100}%
                  </span>
                </div>
              ))
            ) : (
              <p className="col-span-full py-6 text-center text-xs text-slate-400">
                Complete your first lesson in any academy to record verified progress here.
              </p>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
