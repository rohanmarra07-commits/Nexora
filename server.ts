import crypto from 'node:crypto';
import path from 'node:path';
import express, { NextFunction, Request, Response } from 'express';
import dotenv from 'dotenv';
import { createServer as createViteServer } from 'vite';
import { calculateKnowledgeScore, calculateLevelFromXp } from './src/lib/gamification.ts';
import { generateCareerGuidePdf } from './src/lib/pdfGenerator.ts';
import { executePaperOrder } from './src/lib/paperTradingEngine.ts';
import { CAREER_GUIDES } from './src/data/careerGuides.ts';
import { SIMULATED_STOCKS } from './src/data/marketsAndMacro.ts';
import { generateMentorReply } from './src/server/geminiMentor.ts';
import {
  createDefaultPaperTrading,
  createUserSkeleton,
  getDb,
  hashSecret,
  isValidSafeUrl,
  sanitizePublicUser,
  saveDb,
  StoredUser,
  verifySecret,
} from './src/server/store.ts';
import { Lesson, MacroArticle, MentorMessage, PublicLeaderboardEntry } from './src/types/nexora.ts';

dotenv.config();

const PORT = Number(process.env.PORT || 3000);
const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');

const COOKIE_NAME = 'nexora_session';

interface TokenPayload {
  uid: string;
  role: 'learner' | 'admin';
  tv: number;
  exp: number;
}

function signSessionToken(payload: TokenPayload): string {
  const body = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(body).digest('base64url');
  return `${body}.${sig}`;
}

function verifySessionToken(token: string): TokenPayload | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [body, sig] = parts;
  const expectedSig = crypto.createHmac('sha256', SESSION_SECRET).update(body).digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }
  try {
    const parsed = JSON.parse(Buffer.from(body, 'base64url').toString('utf8')) as TokenPayload;
    if (!parsed.uid || parsed.exp < Date.now()) return null;
    return parsed;
  } catch {
    return null;
  }
}

function parseCookies(cookieHeader: string | undefined): Record<string, string> {
  const result: Record<string, string> = {};
  if (!cookieHeader) return result;
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx > 0) {
      const key = part.slice(0, idx).trim();
      const val = part.slice(idx + 1).trim();
      result[key] = decodeURIComponent(val);
    }
  }
  return result;
}

function setSessionCookie(res: Response, token: string, maxAgeMs: number) {
  const maxAgeSec = Math.floor(maxAgeMs / 1000);
  res.setHeader(
    'Set-Cookie',
    `${COOKIE_NAME}=${encodeURIComponent(token)}; Path=/; Max-Age=${maxAgeSec}; HttpOnly; Secure; SameSite=None; Partitioned`
  );
}

function clearSessionCookie(res: Response) {
  res.setHeader(
    'Set-Cookie',
    `${COOKIE_NAME}=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=None; Partitioned`
  );
}

function extractSessionFromRequest(req: Request): { token: string; viaCookie: boolean } | null {
  const header = req.headers.authorization;
  if (header && header.startsWith('Bearer ')) {
    return { token: header.slice('Bearer '.length).trim(), viaCookie: false };
  }
  const cookies = parseCookies(req.headers.cookie);
  if (cookies[COOKIE_NAME]) {
    return { token: cookies[COOKIE_NAME], viaCookie: true };
  }
  return null;
}

interface AuthedRequest extends Request {
  authUser?: StoredUser;
}

function requireAuth(req: AuthedRequest, res: Response, next: NextFunction) {
  const extracted = extractSessionFromRequest(req);
  if (!extracted) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }
  // CSRF safeguard for cookie-authenticated mutations
  if (extracted.viaCookie && ['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method)) {
    const hasCustomHeader = req.headers['x-requested-with'] === 'NEXORA-Client';
    const origin = req.headers.origin;
    const expectedHost = (req.headers['x-forwarded-host'] as string) || req.headers.host;
    let originMatches = false;
    if (origin && expectedHost) {
      try {
        originMatches = new URL(origin).host === expectedHost;
      } catch {
        originMatches = false;
      }
    }
    if (!hasCustomHeader && !originMatches) {
      res.status(403).json({ error: 'Invalid request origin.' });
      return;
    }
  }

  const payload = verifySessionToken(extracted.token);
  if (!payload) {
    res.status(401).json({ error: 'Invalid or expired session.' });
    return;
  }
  const db = getDb();
  const user = db.users.find((u) => u.id === payload.uid);
  if (!user || (typeof payload.tv === 'number' && payload.tv !== user.tokenVersion)) {
    res.status(401).json({ error: 'Session invalidated. Please sign in again.' });
    return;
  }
  req.authUser = user;
  next();
}

function requireAdmin(req: AuthedRequest, res: Response, next: NextFunction) {
  if (!req.authUser || req.authUser.role !== 'admin') {
    res.status(403).json({ error: 'Administrator privileges required.' });
    return;
  }
  next();
}

async function startServer() {
  const app = express();
  app.set('trust proxy', true);
  app.use(express.json({ limit: '1mb' }));

  // Public bootstrap data: curriculum, simulated stocks, macro intelligence, polls, public portfolio, career guides
  app.get('/api/bootstrap', (_req, res) => {
    const db = getDb();
    res.json({
      lessons: db.lessons,
      stocks: SIMULATED_STOCKS,
      articles: db.articles,
      polls: db.polls,
      feedback: db.feedback.filter((f) => f.status !== 'Moderated'),
      techProjects: db.techProjects,
      careerGuides: CAREER_GUIDES,
      adminConfigured: Boolean(process.env.ADMIN_PASSCODE || db.claimedAdminHash),
    });
  });

  // Auth: Register
  app.post('/api/auth/register', (req, res) => {
    const { name, email, password, rememberMe } = req.body ?? {};
    if (typeof name !== 'string' || name.trim().length < 2) {
      res.status(400).json({ error: 'Please enter your full name (at least 2 characters).' });
      return;
    }
    if (typeof email !== 'string' || !email.includes('@') || email.trim().length < 5) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }
    if (typeof password !== 'string' || password.length < 6) {
      res.status(400).json({ error: 'Password must be at least 6 characters.' });
      return;
    }

    const db = getDb();
    const normalizedEmail = email.trim().toLowerCase();
    if (db.users.some((u) => u.email.toLowerCase() === normalizedEmail)) {
      res.status(409).json({ error: 'An account with this email already exists.' });
      return;
    }

    const newUser = createUserSkeleton({
      id: `usr-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
      name: name.trim(),
      email: normalizedEmail,
      role: 'learner',
      passwordHash: hashSecret(password),
      onboardingCompleted: false,
    });

    db.users.push(newUser);
    saveDb(db);

    const ttl = rememberMe === false ? 1000 * 60 * 60 * 24 : 1000 * 60 * 60 * 24 * 7;
    const token = signSessionToken({
      uid: newUser.id,
      role: newUser.role,
      tv: newUser.tokenVersion,
      exp: Date.now() + ttl,
    });
    setSessionCookie(res, token, ttl);

    res.status(201).json({ token, user: sanitizePublicUser(newUser) });
  });

  // Auth: Login
  app.post('/api/auth/login', (req, res) => {
    const { email, password, rememberMe } = req.body ?? {};
    if (typeof email !== 'string' || typeof password !== 'string') {
      res.status(400).json({ error: 'Email and password are required.' });
      return;
    }
    const db = getDb();
    const user = db.users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
    if (!user || user.passwordHash === 'disabled-showcase-account' || !verifySecret(password, user.passwordHash)) {
      res.status(401).json({ error: 'Invalid email or password.' });
      return;
    }

    const ttl = rememberMe === false ? 1000 * 60 * 60 * 24 : 1000 * 60 * 60 * 24 * 7;
    const token = signSessionToken({
      uid: user.id,
      role: user.role,
      tv: user.tokenVersion,
      exp: Date.now() + ttl,
    });
    setSessionCookie(res, token, ttl);
    res.json({ token, user: sanitizePublicUser(user) });
  });

  // Auth: Instant Demo Learner Sandbox Session
  app.post('/api/auth/demo', (_req, res) => {
    const db = getDb();
    const demoEmail = 'demo.learner@nexora.academy';
    let demoUser = db.users.find((u) => u.email === demoEmail);
    if (!demoUser) {
      demoUser = createUserSkeleton({
        id: 'usr-demo-learner',
        name: 'Rohan (Demo Learner)',
        email: demoEmail,
        role: 'learner',
        passwordHash: hashSecret(crypto.randomBytes(16).toString('hex')),
        onboardingCompleted: true,
        xp: 340,
        streakDays: 4,
      });
      demoUser.progress.completedLessonIds = ['fl-money-wealth', 'sm-exchanges-ipos'];
      demoUser.progress.quizScores = { 'fl-money-wealth': 100, 'sm-exchanges-ipos': 100 };
      db.users.push(demoUser);
      saveDb(db);
    }

    const ttl = 1000 * 60 * 60 * 24;
    const token = signSessionToken({
      uid: demoUser.id,
      role: demoUser.role,
      tv: demoUser.tokenVersion,
      exp: Date.now() + ttl,
    });
    setSessionCookie(res, token, ttl);
    res.json({ token, user: sanitizePublicUser(demoUser) });
  });

  // Auth: Session status check (returns 200 cleanly even when anonymous to avoid 401 console noise on landing)
  app.get('/api/auth/session', (req, res) => {
    const extracted = extractSessionFromRequest(req);
    if (!extracted) {
      res.json({ authenticated: false, user: null });
      return;
    }
    const payload = verifySessionToken(extracted.token);
    if (!payload) {
      res.json({ authenticated: false, user: null });
      return;
    }
    const db = getDb();
    const user = db.users.find((u) => u.id === payload.uid);
    if (!user || (typeof payload.tv === 'number' && payload.tv !== user.tokenVersion)) {
      res.json({ authenticated: false, user: null });
      return;
    }
    res.json({ authenticated: true, user: sanitizePublicUser(user) });
  });

  // Auth: Me (strictly protected endpoint)
  app.get('/api/auth/me', requireAuth, (req: AuthedRequest, res) => {
    res.json({ user: sanitizePublicUser(req.authUser!) });
  });

  // Auth: Logout (supports signing out everywhere via tokenVersion bump)
  app.post('/api/auth/logout', (req, res) => {
    const { everywhere } = req.body ?? {};
    const extracted = extractSessionFromRequest(req);
    if (everywhere && extracted) {
      const payload = verifySessionToken(extracted.token);
      if (payload) {
        const db = getDb();
        const user = db.users.find((u) => u.id === payload.uid);
        if (user) {
          user.tokenVersion += 1;
          saveDb(db);
        }
      }
    }
    clearSessionCookie(res);
    res.json({ ok: true });
  });

  // Auth: Change Password
  app.post('/api/auth/change-password', requireAuth, (req: AuthedRequest, res) => {
    const { currentPassword, newPassword } = req.body ?? {};
    if (typeof currentPassword !== 'string' || typeof newPassword !== 'string' || newPassword.length < 6) {
      res.status(400).json({ error: 'Provide your current password and a new password (at least 6 characters).' });
      return;
    }
    const db = getDb();
    const user = db.users.find((u) => u.id === req.authUser!.id)!;
    if (!verifySecret(currentPassword, user.passwordHash)) {
      res.status(403).json({ error: 'Current password is incorrect.' });
      return;
    }
    user.passwordHash = hashSecret(newPassword);
    user.tokenVersion += 1;
    saveDb(db);

    const ttl = 1000 * 60 * 60 * 24 * 7;
    const token = signSessionToken({
      uid: user.id,
      role: user.role,
      tv: user.tokenVersion,
      exp: Date.now() + ttl,
    });
    setSessionCookie(res, token, ttl);
    res.json({ token, user: sanitizePublicUser(user) });
  });

  // Auth: Password Recovery Request & Reset
  app.post('/api/auth/forgot-password', (req, res) => {
    const { email } = req.body ?? {};
    if (typeof email !== 'string' || !email.includes('@')) {
      res.status(400).json({ error: 'Please enter a valid account email.' });
      return;
    }
    const db = getDb();
    const user = db.users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
    if (!user || user.passwordHash === 'disabled-showcase-account') {
      res.status(404).json({ error: 'No registered learner account found for that email.' });
      return;
    }
    const code = String(crypto.randomInt(100000, 999999));
    user.resetCodeHash = hashSecret(code);
    user.resetCodeExpiresAt = Date.now() + 1000 * 60 * 15;
    saveDb(db);
    res.json({
      message: 'A 6-digit verification code has been generated (valid for 15 minutes).',
      verificationCodePreview: code,
    });
  });

  app.post('/api/auth/reset-password', (req, res) => {
    const { email, code, newPassword } = req.body ?? {};
    if (typeof email !== 'string' || typeof code !== 'string' || typeof newPassword !== 'string' || newPassword.length < 6) {
      res.status(400).json({ error: 'Email, 6-digit code, and new password (min 6 chars) are required.' });
      return;
    }
    const db = getDb();
    const user = db.users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
    if (
      !user ||
      !user.resetCodeHash ||
      !user.resetCodeExpiresAt ||
      user.resetCodeExpiresAt < Date.now() ||
      !verifySecret(code.trim(), user.resetCodeHash)
    ) {
      res.status(400).json({ error: 'Invalid or expired verification code.' });
      return;
    }
    user.passwordHash = hashSecret(newPassword);
    user.resetCodeHash = null;
    user.resetCodeExpiresAt = null;
    user.tokenVersion += 1;
    saveDb(db);

    const ttl = 1000 * 60 * 60 * 24 * 7;
    const token = signSessionToken({
      uid: user.id,
      role: user.role,
      tv: user.tokenVersion,
      exp: Date.now() + ttl,
    });
    setSessionCookie(res, token, ttl);
    res.json({ token, user: sanitizePublicUser(user) });
  });

  // Onboarding & Account Preferences
  app.patch('/api/profile/preferences', requireAuth, (req: AuthedRequest, res) => {
    const {
      ageBracket,
      parentalConsentConfirmed,
      guardianEmail,
      learningGoals,
      experienceLevel,
      privacyHideFromLeaderboard,
      startingCapital,
      onboardingCompleted,
      name,
    } = req.body ?? {};

    const db = getDb();
    const user = db.users.find((u) => u.id === req.authUser!.id)!;

    const isMinor = ageBracket === '13-15' || ageBracket === '16-17';
    if (isMinor && !parentalConsentConfirmed) {
      res.status(400).json({ error: 'Parental or guardian consent confirmation is required for learners under 18.' });
      return;
    }

    if (typeof name === 'string' && name.trim().length >= 2) {
      user.name = name.trim();
    }

    user.preferences = {
      ageBracket: ageBracket || user.preferences.ageBracket,
      parentalConsentConfirmed: Boolean(parentalConsentConfirmed ?? user.preferences.parentalConsentConfirmed),
      guardianEmail: typeof guardianEmail === 'string' ? guardianEmail.trim() : user.preferences.guardianEmail,
      learningGoals: Array.isArray(learningGoals) ? learningGoals.slice(0, 6) : user.preferences.learningGoals,
      experienceLevel: experienceLevel || user.preferences.experienceLevel,
      privacyHideFromLeaderboard:
        typeof privacyHideFromLeaderboard === 'boolean'
          ? privacyHideFromLeaderboard
          : user.preferences.privacyHideFromLeaderboard,
      onboardingCompleted:
        typeof onboardingCompleted === 'boolean' ? onboardingCompleted : user.preferences.onboardingCompleted,
    };

    if (typeof startingCapital === 'number' && startingCapital >= 10000 && startingCapital <= 100000000) {
      if (user.paperTrading.orders.length === 0) {
        user.paperTrading.startingCapital = startingCapital;
        user.paperTrading.cash = startingCapital;
      }
    }

    saveDb(db);
    res.json({ user: sanitizePublicUser(user) });
  });

  // Lesson completion, quiz submission, & bookmarking
  app.post('/api/lessons/:lessonId/complete', requireAuth, (req: AuthedRequest, res) => {
    const { lessonId } = req.params;
    const { quizScore } = req.body ?? {};
    const db = getDb();
    const lesson = db.lessons.find((l) => l.id === lessonId);
    if (!lesson) {
      res.status(404).json({ error: 'Lesson not found.' });
      return;
    }
    const user = db.users.find((u) => u.id === req.authUser!.id)!;
    const numericScore = typeof quizScore === 'number' ? Math.max(0, Math.min(100, Math.round(quizScore))) : 100;

    const alreadyCompleted = user.progress.completedLessonIds.includes(lessonId);
    if (!alreadyCompleted) {
      user.progress.completedLessonIds.push(lessonId);
      user.progress.xp += lesson.xpReward;
    }
    const prevScore = user.progress.quizScores[lessonId] ?? 0;
    user.progress.quizScores[lessonId] = Math.max(prevScore, numericScore);

    const today = new Date().toISOString().slice(0, 10);
    if (user.progress.lastActiveDate !== today) {
      user.progress.streakDays += 1;
      user.progress.lastActiveDate = today;
    }

    saveDb(db);
    res.json({ user: sanitizePublicUser(user), xpAwarded: alreadyCompleted ? 0 : lesson.xpReward });
  });

  app.post('/api/lessons/:lessonId/toggle-save', requireAuth, (req: AuthedRequest, res) => {
    const { lessonId } = req.params;
    const db = getDb();
    const user = db.users.find((u) => u.id === req.authUser!.id)!;
    const idx = user.progress.savedLessonIds.indexOf(lessonId);
    if (idx >= 0) {
      user.progress.savedLessonIds.splice(idx, 1);
    } else {
      user.progress.savedLessonIds.push(lessonId);
    }
    saveDb(db);
    res.json({ user: sanitizePublicUser(user) });
  });

  app.post('/api/challenges/:challengeId/complete', requireAuth, (req: AuthedRequest, res) => {
    const { challengeId } = req.params;
    const db = getDb();
    const user = db.users.find((u) => u.id === req.authUser!.id)!;
    if (!user.progress.completedChallengeIds.includes(challengeId)) {
      user.progress.completedChallengeIds.push(challengeId);
      user.progress.xp += 75;
      saveDb(db);
    }
    res.json({ user: sanitizePublicUser(user) });
  });

  // Paper Trading routes
  app.post('/api/trading/order', requireAuth, (req: AuthedRequest, res) => {
    const { symbol, side, type, quantity, marketPrice, limitPrice, stopLoss, targetPrice } = req.body ?? {};
    const db = getDb();
    const user = db.users.find((u) => u.id === req.authUser!.id)!;

    if (!SIMULATED_STOCKS.some((s) => s.symbol === symbol)) {
      res.status(400).json({ error: 'Unknown simulated symbol.' });
      return;
    }

    const result = executePaperOrder(user.paperTrading, {
      symbol,
      side,
      type,
      quantity: Number(quantity),
      marketPrice: Number(marketPrice),
      limitPrice: limitPrice ? Number(limitPrice) : undefined,
      stopLoss: stopLoss ? Number(stopLoss) : undefined,
      targetPrice: targetPrice ? Number(targetPrice) : undefined,
    });

    if (!result.ok) {
      res.status(400).json({ error: result.error });
      return;
    }

    const isFirstTrade = user.paperTrading.orders.length === 0;
    user.paperTrading = result.nextState;
    if (isFirstTrade) {
      user.progress.xp += 50;
    }
    saveDb(db);
    res.json({ user: sanitizePublicUser(user), order: result.order });
  });

  app.post('/api/trading/scenario', requireAuth, (req: AuthedRequest, res) => {
    const { scenario } = req.body ?? {};
    const allowed = ['NORMAL', 'BULL_RALLY', 'FLASH_CRASH', 'VOLATILITY_SPIKE', 'RATE_CUT'];
    if (!allowed.includes(scenario)) {
      res.status(400).json({ error: 'Invalid market scenario.' });
      return;
    }
    const db = getDb();
    const user = db.users.find((u) => u.id === req.authUser!.id)!;
    user.paperTrading.activeScenario = scenario;
    saveDb(db);
    res.json({ user: sanitizePublicUser(user) });
  });

  app.post('/api/trading/watchlist', requireAuth, (req: AuthedRequest, res) => {
    const { symbol } = req.body ?? {};
    const db = getDb();
    const user = db.users.find((u) => u.id === req.authUser!.id)!;
    const idx = user.paperTrading.watchlist.indexOf(symbol);
    if (idx >= 0) {
      user.paperTrading.watchlist.splice(idx, 1);
    } else if (SIMULATED_STOCKS.some((s) => s.symbol === symbol)) {
      user.paperTrading.watchlist.push(symbol);
    }
    saveDb(db);
    res.json({ user: sanitizePublicUser(user) });
  });

  app.post('/api/trading/reset', requireAuth, (req: AuthedRequest, res) => {
    const { startingCapital } = req.body ?? {};
    const cap =
      typeof startingCapital === 'number' && startingCapital >= 50000 && startingCapital <= 50000000
        ? startingCapital
        : 1000000;
    const db = getDb();
    const user = db.users.find((u) => u.id === req.authUser!.id)!;
    user.paperTrading = createDefaultPaperTrading(cap);
    saveDb(db);
    res.json({ user: sanitizePublicUser(user) });
  });

  app.post('/api/trading/journal', requireAuth, (req: AuthedRequest, res) => {
    const { symbol, side, thesis, expectation, mistakesOrRisk, lessonLearned, emotion } = req.body ?? {};
    if (typeof thesis !== 'string' || thesis.trim().length < 5) {
      res.status(400).json({ error: 'Please write a brief trade thesis (at least 5 characters).' });
      return;
    }
    const db = getDb();
    const user = db.users.find((u) => u.id === req.authUser!.id)!;
    user.paperTrading.journal.unshift({
      id: `jrn-${Date.now()}`,
      symbol: typeof symbol === 'string' ? symbol : 'TCS-SIM',
      side: side === 'SELL' ? 'SELL' : 'BUY',
      thesis: thesis.trim(),
      expectation: typeof expectation === 'string' ? expectation.trim() : '',
      mistakesOrRisk: typeof mistakesOrRisk === 'string' ? mistakesOrRisk.trim() : '',
      lessonLearned: typeof lessonLearned === 'string' ? lessonLearned.trim() : '',
      emotion: emotion || 'Calm',
      createdAt: new Date().toISOString(),
    });
    user.progress.xp += 35;
    saveDb(db);
    res.json({ user: sanitizePublicUser(user) });
  });

  // Entrepreneurship simulations
  app.post('/api/business/simulations', requireAuth, (req: AuthedRequest, res) => {
    const { name, productType, unitPrice, unitCost, fixedMonthlyCost, marketingBudget, cac, monthlyLeads, conversionRatePct } =
      req.body ?? {};
    if (typeof name !== 'string' || name.trim().length < 2) {
      res.status(400).json({ error: 'Venture name is required.' });
      return;
    }
    const db = getDb();
    const user = db.users.find((u) => u.id === req.authUser!.id)!;
    user.businessSimulations.unshift({
      id: `biz-${Date.now()}`,
      name: name.trim(),
      productType: typeof productType === 'string' ? productType.trim() : 'Digital SaaS',
      unitPrice: Number(unitPrice) || 0,
      unitCost: Number(unitCost) || 0,
      fixedMonthlyCost: Number(fixedMonthlyCost) || 0,
      marketingBudget: Number(marketingBudget) || 0,
      cac: Number(cac) || 0,
      monthlyLeads: Number(monthlyLeads) || 0,
      conversionRatePct: Number(conversionRatePct) || 0,
      createdAt: new Date().toISOString(),
    });
    user.progress.xp += 45;
    saveDb(db);
    res.json({ user: sanitizePublicUser(user) });
  });

  // Tech & Digital Creation Lab Portfolio
  app.post('/api/tech/projects', requireAuth, (req: AuthedRequest, res) => {
    const { title, track, description, stack, liveOrRepoUrl, milestonesCompleted, totalMilestones } = req.body ?? {};
    if (typeof title !== 'string' || title.trim().length < 3) {
      res.status(400).json({ error: 'Project title must be at least 3 characters.' });
      return;
    }
    if (typeof liveOrRepoUrl === 'string' && !isValidSafeUrl(liveOrRepoUrl)) {
      res.status(400).json({ error: 'Project URL must use http:// or https://.' });
      return;
    }
    const db = getDb();
    const user = db.users.find((u) => u.id === req.authUser!.id)!;
    const project = {
      id: `proj-${Date.now()}`,
      userId: user.id,
      authorName: user.name,
      title: title.trim(),
      track: typeof track === 'string' ? track : 'Website Development',
      description: typeof description === 'string' ? description.trim() : '',
      stack: Array.isArray(stack) ? stack.slice(0, 6) : ['TypeScript', 'React'],
      liveOrRepoUrl: typeof liveOrRepoUrl === 'string' ? liveOrRepoUrl.trim() : '',
      milestonesCompleted: Number(milestonesCompleted) || 1,
      totalMilestones: Number(totalMilestones) || 4,
      createdAt: new Date().toISOString(),
    };
    user.techProjects.unshift(project);
    db.techProjects.unshift(project);
    user.progress.xp += 80;
    saveDb(db);
    res.status(201).json({ user: sanitizePublicUser(user), techProjects: db.techProjects });
  });

  // Community Feedback, Polls, & Privacy-Respecting Leaderboard
  app.get('/api/leaderboard', requireAuth, (req: AuthedRequest, res) => {
    const db = getDb();
    const totalLessons = db.lessons.length;
    const entries: PublicLeaderboardEntry[] = db.users
      .map((u) => {
        const lvl = calculateLevelFromXp(u.progress.xp);
        const isCurrent = u.id === req.authUser!.id;
        return {
          rank: 0,
          displayName: u.preferences.privacyHideFromLeaderboard
            ? isCurrent
              ? `${u.name} (Private)`
              : `Learner #${u.id.slice(-4).toUpperCase()}`
            : u.name,
          level: lvl.level,
          xp: u.progress.xp,
          streakDays: u.progress.streakDays,
          knowledgeScore: calculateKnowledgeScore(u.progress, totalLessons),
          isCurrentUser: isCurrent,
        };
      })
      .sort((a, b) => b.xp - a.xp)
      .map((entry, idx) => ({ ...entry, rank: idx + 1 }));

    res.json({ leaderboard: entries });
  });

  app.post('/api/community/feedback', requireAuth, (req: AuthedRequest, res) => {
    const { type, moduleName, rating, message } = req.body ?? {};
    if (typeof message !== 'string' || message.trim().length < 5) {
      res.status(400).json({ error: 'Please write feedback of at least 5 characters.' });
      return;
    }
    const db = getDb();
    const user = db.users.find((u) => u.id === req.authUser!.id)!;
    const item = {
      id: `fb-${Date.now()}`,
      userId: user.id,
      authorName: user.preferences.privacyHideFromLeaderboard ? 'Anonymous Learner' : user.name,
      type: type || 'Suggestion',
      moduleName: moduleName || 'General Platform',
      rating: Math.max(1, Math.min(5, Number(rating) || 5)),
      message: message.trim(),
      status: 'Open' as const,
      createdAt: new Date().toISOString(),
    };
    db.feedback.unshift(item);
    user.progress.xp += 25;
    saveDb(db);
    res.status(201).json({
      feedback: db.feedback.filter((f) => f.status !== 'Moderated'),
      user: sanitizePublicUser(user),
    });
  });

  app.post('/api/community/polls/:pollId/vote', requireAuth, (req: AuthedRequest, res) => {
    const { pollId } = req.params;
    const { optionId } = req.body ?? {};
    const db = getDb();
    const poll = db.polls.find((p) => p.id === pollId);
    if (!poll) {
      res.status(404).json({ error: 'Poll not found.' });
      return;
    }
    if (poll.votedUserIds.includes(req.authUser!.id)) {
      res.status(400).json({ error: 'You have already voted in this poll.' });
      return;
    }
    const opt = poll.options.find((o) => o.id === optionId);
    if (!opt) {
      res.status(400).json({ error: 'Invalid poll option.' });
      return;
    }
    opt.votes += 1;
    poll.votedUserIds.push(req.authUser!.id);
    saveDb(db);
    res.json({ polls: db.polls });
  });

  // Admin: Status & First-Run Claim or Passcode Verification
  app.get('/api/admin/status', (_req, res) => {
    const db = getDb();
    const hasEnvPasscode = Boolean(process.env.ADMIN_PASSCODE && process.env.ADMIN_PASSCODE.trim().length > 0);
    res.json({
      adminConfigured: hasEnvPasscode || Boolean(db.claimedAdminHash),
      usesEnvPasscode: hasEnvPasscode,
    });
  });

  app.post('/api/admin/claim', requireAuth, (req: AuthedRequest, res) => {
    const { passcode } = req.body ?? {};
    if (typeof passcode !== 'string' || passcode.trim().length < 6) {
      res.status(400).json({ error: 'Admin passcode must be at least 6 characters.' });
      return;
    }
    const db = getDb();
    const envPasscode = process.env.ADMIN_PASSCODE?.trim();
    if (envPasscode) {
      if (passcode !== envPasscode) {
        res.status(403).json({ error: 'Incorrect administrator passcode.' });
        return;
      }
    } else if (db.claimedAdminHash) {
      if (!verifySecret(passcode, db.claimedAdminHash)) {
        res.status(403).json({ error: 'Incorrect administrator passcode.' });
        return;
      }
    } else {
      db.claimedAdminHash = hashSecret(passcode.trim());
    }

    const user = db.users.find((u) => u.id === req.authUser!.id)!;
    user.role = 'admin';
    saveDb(db);

    const token = signSessionToken({
      uid: user.id,
      role: 'admin',
      tv: user.tokenVersion,
      exp: Date.now() + 1000 * 60 * 60 * 24 * 7,
    });
    setSessionCookie(res, token, 1000 * 60 * 60 * 24 * 7);
    res.json({ token, user: sanitizePublicUser(user) });
  });

  // Admin: Analytics & Users & Feedback Triage
  app.get('/api/admin/overview', requireAuth, requireAdmin, (_req, res) => {
    const db = getDb();
    const activeLearners = db.users.length;
    const totalLessonsCompleted = db.users.reduce((sum, u) => sum + u.progress.completedLessonIds.length, 0);
    const totalSimulatedTrades = db.users.reduce((sum, u) => sum + u.paperTrading.orders.length, 0);
    res.json({
      stats: {
        activeLearners,
        totalLessons: db.lessons.length,
        totalArticles: db.articles.length,
        totalLessonsCompleted,
        totalSimulatedTrades,
        openFeedbackCount: db.feedback.filter((f) => f.status === 'Open').length,
      },
      users: db.users.map((u) => ({
        id: u.id,
        name: u.name,
        email: u.email,
        role: u.role,
        xp: u.progress.xp,
        streakDays: u.progress.streakDays,
        completedLessons: u.progress.completedLessonIds.length,
        ageBracket: u.preferences.ageBracket,
        createdAt: u.createdAt,
      })),
      feedback: db.feedback,
    });
  });

  app.patch('/api/admin/feedback/:id', requireAuth, requireAdmin, (req, res) => {
    const { id } = req.params;
    const { status } = req.body ?? {};
    const allowed = ['Open', 'Under Review', 'Planned', 'Resolved', 'Moderated'];
    if (!allowed.includes(status)) {
      res.status(400).json({ error: 'Invalid status.' });
      return;
    }
    const db = getDb();
    const item = db.feedback.find((f) => f.id === id);
    if (!item) {
      res.status(404).json({ error: 'Feedback item not found.' });
      return;
    }
    item.status = status;
    saveDb(db);
    res.json({ feedback: db.feedback });
  });

  app.post('/api/admin/lessons', requireAuth, requireAdmin, (req, res) => {
    const { category, title, subtitle, level, durationMinutes, xpReward, summary, realWorldExample, quizQuestion, quizOptions, correctIndex } =
      req.body ?? {};
    if (typeof title !== 'string' || title.trim().length < 4 || typeof summary !== 'string' || summary.trim().length < 10) {
      res.status(400).json({ error: 'Lesson title and summary are required.' });
      return;
    }
    const db = getDb();
    const newLesson: Lesson = {
      id: `custom-${Date.now()}`,
      category: category || 'financial-literacy',
      title: title.trim(),
      subtitle: typeof subtitle === 'string' && subtitle.trim() ? subtitle.trim() : 'Published via NEXORA Admin Studio.',
      level: level || 'Beginner',
      durationMinutes: Number(durationMinutes) || 10,
      xpReward: Number(xpReward) || 120,
      summary: summary.trim(),
      keyTakeaways: [
        'Apply core principles immediately in your personal simulation workspace.',
        'Evaluate risk, time horizon, and real purchasing power before committing capital.',
      ],
      realWorldExample:
        typeof realWorldExample === 'string' && realWorldExample.trim()
          ? realWorldExample.trim()
          : 'Analyze how real households and startups apply this framework in quarterly decisions.',
      practicalExercise: 'Review this module with a peer and complete the knowledge check.',
      quiz: [
        {
          id: `q-custom-${Date.now()}`,
          question:
            typeof quizQuestion === 'string' && quizQuestion.trim()
              ? quizQuestion.trim()
              : 'What is the core principle covered in this lesson?',
          options:
            Array.isArray(quizOptions) && quizOptions.length >= 2
              ? quizOptions
              : ['Long-term discipline and risk awareness', 'Short-term speculation without research'],
          correctIndex: Number(correctIndex) || 0,
          explanation: 'Verified by NEXORA Curriculum Team.',
        },
      ],
    };
    db.lessons.unshift(newLesson);
    saveDb(db);
    res.status(201).json({ lessons: db.lessons, lesson: newLesson });
  });

  app.post('/api/admin/articles', requireAuth, requireAdmin, (req, res) => {
    const {
      title,
      category,
      sourceName,
      sourceUrl,
      whatHappened,
      whyItHappened,
      affectedRegionsAndSectors,
      economicConsequences,
      marketAndBusinessImpact,
      learnerTakeaway,
    } = req.body ?? {};
    if (typeof title !== 'string' || title.trim().length < 5 || typeof whatHappened !== 'string') {
      res.status(400).json({ error: 'Article title and summary are required.' });
      return;
    }
    if (typeof sourceUrl === 'string' && !isValidSafeUrl(sourceUrl)) {
      res.status(400).json({ error: 'Source URL must use http:// or https://.' });
      return;
    }
    const db = getDb();
    const newArticle: MacroArticle = {
      id: `macro-${Date.now()}`,
      title: title.trim(),
      category: category || 'Monetary Policy',
      publishedAt: new Date().toISOString().slice(0, 10),
      sourceName: typeof sourceName === 'string' && sourceName.trim() ? sourceName.trim() : 'NEXORA Macro Desk',
      sourceUrl: typeof sourceUrl === 'string' && sourceUrl.trim() ? sourceUrl.trim() : 'https://www.imf.org/',
      readTimeMinutes: 5,
      whatHappened: whatHappened.trim(),
      whyItHappened: (whyItHappened || 'Driven by evolving macro indicators and policy responses.').trim(),
      affectedRegionsAndSectors: (affectedRegionsAndSectors || 'Global trade, banking, and consumer sectors.').trim(),
      economicConsequences: (economicConsequences || 'Influences borrowing costs, inflation, and capital flows.').trim(),
      marketAndBusinessImpact: (marketAndBusinessImpact || 'Impacts sector margins and valuation multiples.').trim(),
      learnerTakeaway: (learnerTakeaway || 'Separate short-term market noise from long-term fundamental trends.').trim(),
      verifiedFacts: [whatHappened.trim()],
      expertPerspectives: ['Economists recommend monitoring subsequent quarterly data before drawing conclusions.'],
      possibleScenarios: ['Outcome depends on inflation trajectory and policy execution; avoid treating projections as guarantees.'],
    };
    db.articles.unshift(newArticle);
    saveDb(db);
    res.status(201).json({ articles: db.articles, article: newArticle });
  });

  // Personal AI Mentor Chat (Gemini server-side proxy)
  app.post('/api/mentor/chat', requireAuth, async (req: AuthedRequest, res) => {
    const { message, contextModule } = req.body ?? {};
    if (typeof message !== 'string' || message.trim().length < 2) {
      res.status(400).json({ error: 'Please enter a question or topic for your mentor.' });
      return;
    }
    const db = getDb();
    const user = db.users.find((u) => u.id === req.authUser!.id)!;

    try {
      const replyText = await generateMentorReply({
        user: sanitizePublicUser(user),
        message: message.trim(),
        contextModule: typeof contextModule === 'string' ? contextModule : undefined,
        history: user.mentorChatHistory,
      });

      const now = new Date().toISOString();
      const userMsg: MentorMessage = {
        id: `m-usr-${Date.now()}`,
        role: 'user',
        content: message.trim(),
        contextModule: typeof contextModule === 'string' ? contextModule : undefined,
        createdAt: now,
      };
      const assistantMsg: MentorMessage = {
        id: `m-ast-${Date.now() + 1}`,
        role: 'assistant',
        content: replyText,
        contextModule: typeof contextModule === 'string' ? contextModule : undefined,
        createdAt: new Date().toISOString(),
      };

      user.mentorChatHistory = [...user.mentorChatHistory, userMsg, assistantMsg].slice(-40);
      user.progress.xp += 10;
      saveDb(db);
      res.json({ user: sanitizePublicUser(user), reply: assistantMsg });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Mentor service temporarily unavailable.';
      const status = msg.includes('GEMINI_API_KEY') ? 503 : 502;
      res.status(status).json({ error: msg });
    }
  });

  app.delete('/api/mentor/chat', requireAuth, (req: AuthedRequest, res) => {
    const db = getDb();
    const user = db.users.find((u) => u.id === req.authUser!.id)!;
    user.mentorChatHistory = [];
    saveDb(db);
    res.json({ user: sanitizePublicUser(user) });
  });

  // Career Option Guidance & Real PDF Downloads
  app.get('/api/careers/guides', (_req, res) => {
    res.json({ careerGuides: CAREER_GUIDES });
  });

  app.get('/api/careers/guides/:id/pdf', (req, res) => {
    const guide = CAREER_GUIDES.find((g) => g.id === req.params.id);
    if (!guide) {
      res.status(404).json({ error: 'Career guide not found.' });
      return;
    }

    // Optional personalization if caller has an active session
    let personalizedUser = null;
    const extracted = extractSessionFromRequest(req);
    if (extracted) {
      const payload = verifySessionToken(extracted.token);
      if (payload) {
        const db = getDb();
        const found = db.users.find((u) => u.id === payload.uid);
        if (found && payload.tv === found.tokenVersion) {
          personalizedUser = sanitizePublicUser(found);
        }
      }
    }

    const pdfBytes = generateCareerGuidePdf(guide, personalizedUser);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="NEXORA-${guide.slug}.pdf"`);
    res.send(Buffer.from(pdfBytes));
  });

  // Vite integration in dev vs static serving in prod
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`NEXORA server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
