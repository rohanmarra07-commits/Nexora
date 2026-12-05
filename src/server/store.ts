import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { SEED_LESSONS } from '../data/curriculum.ts';
import {
  SEED_FEEDBACK,
  SEED_MACRO_ARTICLES,
  SEED_POLLS,
  SEED_TECH_PROJECTS,
} from '../data/marketsAndMacro.ts';
import {
  CommunityPoll,
  FeedbackItem,
  Lesson,
  MacroArticle,
  PaperTradingState,
  TechPortfolioProject,
  UserProfile,
} from '../types/nexora.ts';

export interface StoredUser extends UserProfile {
  passwordHash: string;
  tokenVersion: number;
  resetCodeHash?: string | null;
  resetCodeExpiresAt?: number | null;
}

export interface NexoraDatabase {
  users: StoredUser[];
  lessons: Lesson[];
  articles: MacroArticle[];
  feedback: FeedbackItem[];
  polls: CommunityPoll[];
  techProjects: TechPortfolioProject[];
  claimedAdminHash: string | null;
}

const DATA_DIR = path.resolve(process.cwd(), '.data');
const DB_FILE = path.join(DATA_DIR, 'nexora-store.json');

export function hashSecret(secret: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(secret, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifySecret(secret: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  const derived = crypto.scryptSync(secret, salt, 64);
  const keyBuf = Buffer.from(keyHex, 'hex');
  if (derived.length !== keyBuf.length) return false;
  return crypto.timingSafeEqual(derived, keyBuf);
}

export function createDefaultPaperTrading(startingCapital = 1000000): PaperTradingState {
  return {
    startingCapital,
    cash: startingCapital,
    positions: [],
    orders: [],
    watchlist: ['TCS-SIM', 'RELIANCE-SIM', 'HDFCBANK-SIM', 'TATAMOTORS-SIM', 'NIFTY50-ETF'],
    journal: [],
    benchmarkReturnPct: 2.15,
    activeScenario: 'NORMAL',
  };
}

export function createUserSkeleton(params: {
  id: string;
  name: string;
  email: string;
  role: 'learner' | 'admin';
  passwordHash: string;
  onboardingCompleted?: boolean;
  xp?: number;
  streakDays?: number;
}): StoredUser {
  const today = new Date().toISOString().slice(0, 10);
  return {
    id: params.id,
    name: params.name,
    email: params.email,
    role: params.role,
    passwordHash: params.passwordHash,
    createdAt: new Date().toISOString(),
    preferences: {
      ageBracket: '18-24',
      parentalConsentConfirmed: true,
      learningGoals: ['Financial Literacy', 'Paper Trading', 'Entrepreneurship'],
      experienceLevel: 'Beginner',
      privacyHideFromLeaderboard: false,
      onboardingCompleted: params.onboardingCompleted ?? false,
    },
    progress: {
      xp: params.xp ?? 120,
      streakDays: params.streakDays ?? 3,
      lastActiveDate: today,
      completedLessonIds: [],
      savedLessonIds: ['fl-compound-inflation'],
      quizScores: {},
      completedChallengeIds: [],
      moduleRatings: {},
    },
    paperTrading: createDefaultPaperTrading(1000000),
    businessSimulations: [],
    techProjects: [],
    mentorChatHistory: [],
    tokenVersion: 1,
    resetCodeHash: null,
    resetCodeExpiresAt: null,
  };
}

function createInitialDatabase(): NexoraDatabase {
  // Seed sample peer learners for realistic leaderboard & community context (non-login showcase profiles)
  const peer1 = createUserSkeleton({
    id: 'seed-user-1',
    name: 'Aarav Mehta',
    email: 'aarav.scholar@example.edu',
    role: 'learner',
    passwordHash: 'disabled-showcase-account',
    onboardingCompleted: true,
    xp: 1420,
    streakDays: 11,
  });
  peer1.progress.completedLessonIds = [
    'fl-money-wealth',
    'fl-budgeting-emergency',
    'fl-assets-liabilities',
    'fl-compound-inflation',
    'sm-exchanges-ipos',
    'ent-problems-models',
  ];
  peer1.progress.quizScores = {
    'fl-money-wealth': 100,
    'fl-budgeting-emergency': 100,
    'fl-compound-inflation': 90,
  };

  const peer2 = createUserSkeleton({
    id: 'seed-user-2',
    name: 'Diya Nair',
    email: 'diya.builder@example.edu',
    role: 'learner',
    passwordHash: 'disabled-showcase-account',
    onboardingCompleted: true,
    xp: 1180,
    streakDays: 8,
  });
  peer2.progress.completedLessonIds = [
    'fl-money-wealth',
    'fl-budgeting-emergency',
    'tech-fullstack-ai',
    'rws-career-freelance',
  ];
  peer2.progress.quizScores = {
    'fl-money-wealth': 95,
    'tech-fullstack-ai': 100,
  };

  const peer3 = createUserSkeleton({
    id: 'seed-user-3',
    name: 'Kabir Verma',
    email: 'kabir.macro@example.edu',
    role: 'learner',
    passwordHash: 'disabled-showcase-account',
    onboardingCompleted: true,
    xp: 890,
    streakDays: 5,
  });
  peer3.progress.completedLessonIds = ['fl-money-wealth', 'sm-exchanges-ipos', 'sm-fundamental-technical'];

  return {
    users: [peer1, peer2, peer3],
    lessons: SEED_LESSONS,
    articles: SEED_MACRO_ARTICLES,
    feedback: SEED_FEEDBACK,
    polls: SEED_POLLS,
    techProjects: SEED_TECH_PROJECTS,
    claimedAdminHash: null,
  };
}

let dbCache: NexoraDatabase | null = null;

export function getDb(): NexoraDatabase {
  if (dbCache) return dbCache;
  try {
    if (fs.existsSync(DB_FILE)) {
      const raw = fs.readFileSync(DB_FILE, 'utf8');
      const parsed = JSON.parse(raw) as NexoraDatabase;
      for (const u of parsed.users) {
        if (!Array.isArray(u.mentorChatHistory)) u.mentorChatHistory = [];
        if (typeof u.tokenVersion !== 'number') u.tokenVersion = 1;
      }
      dbCache = parsed;
      return dbCache;
    }
  } catch (err) {
    console.error('Failed to read store file, initializing fresh store:', err);
  }
  dbCache = createInitialDatabase();
  saveDb(dbCache);
  return dbCache;
}

export function saveDb(next: NexoraDatabase): void {
  dbCache = next;
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    const tmpFile = `${DB_FILE}.tmp`;
    fs.writeFileSync(tmpFile, JSON.stringify(next, null, 2), 'utf8');
    fs.renameSync(tmpFile, DB_FILE);
  } catch (err) {
    console.error('Failed to persist store file:', err);
  }
}

export function sanitizePublicUser(user: StoredUser): UserProfile {
  const {
    passwordHash: _omitted,
    tokenVersion: _tv,
    resetCodeHash: _rch,
    resetCodeExpiresAt: _rce,
    ...publicUser
  } = user;
  return {
    ...publicUser,
    mentorChatHistory: publicUser.mentorChatHistory ?? [],
  };
}

export function isValidSafeUrl(value: string): boolean {
  if (!value || !value.trim()) return true;
  try {
    const parsed = new URL(value.trim());
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}
