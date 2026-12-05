export type UserRole = 'learner' | 'admin';

export type AgeBracket = '13-15' | '16-17' | '18-24' | '25+';

export type LessonLevel = 'Beginner' | 'Intermediate' | 'Advanced';

export type ModuleCategory =
  | 'financial-literacy'
  | 'stock-market'
  | 'entrepreneurship'
  | 'tech-lab'
  | 'real-world-skills';

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface Lesson {
  id: string;
  category: ModuleCategory;
  title: string;
  subtitle: string;
  level: LessonLevel;
  durationMinutes: number;
  xpReward: number;
  summary: string;
  keyTakeaways: string[];
  realWorldExample: string;
  practicalExercise: string;
  interactiveWidget?: 'compound' | 'budget' | 'inflation' | 'debt' | 'tax' | 'backtest' | 'valuation';
  quiz: QuizQuestion[];
}

export interface StockSymbol {
  symbol: string;
  name: string;
  sector: string;
  exchange: string;
  basePrice: number;
  marketCapCr: number;
  peRatio: number;
  roePercent: number;
  dividendYieldPercent: number;
  description: string;
  beta: number;
}

export interface CandlePoint {
  time: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export type OrderSide = 'BUY' | 'SELL';
export type OrderType = 'MARKET' | 'LIMIT';
export type ScenarioType = 'NORMAL' | 'BULL_RALLY' | 'FLASH_CRASH' | 'VOLATILITY_SPIKE' | 'RATE_CUT';

export interface PaperPosition {
  symbol: string;
  quantity: number;
  avgPrice: number;
  stopLoss?: number;
  targetPrice?: number;
  updatedAt: string;
}

export interface PaperOrder {
  id: string;
  symbol: string;
  side: OrderSide;
  type: OrderType;
  quantity: number;
  price: number;
  limitPrice?: number;
  stopLoss?: number;
  targetPrice?: number;
  status: 'FILLED' | 'OPEN_LIMIT' | 'CANCELLED';
  realizedPnl: number;
  timestamp: string;
  scenario: ScenarioType;
}

export interface TradingJournalEntry {
  id: string;
  symbol: string;
  side: OrderSide;
  thesis: string;
  expectation: string;
  mistakesOrRisk: string;
  lessonLearned: string;
  emotion: 'Calm' | 'Confident' | 'FOMO' | 'Cautious' | 'Anxious';
  createdAt: string;
}

export interface PaperTradingState {
  startingCapital: number;
  cash: number;
  positions: PaperPosition[];
  orders: PaperOrder[];
  watchlist: string[];
  journal: TradingJournalEntry[];
  benchmarkReturnPct: number;
  activeScenario: ScenarioType;
}

export interface MacroArticle {
  id: string;
  title: string;
  category:
    | 'Monetary Policy'
    | 'Global Trade'
    | 'Geopolitics'
    | 'Energy Markets'
    | 'Technology'
    | 'Corporate & Budgets';
  publishedAt: string;
  sourceName: string;
  sourceUrl: string;
  readTimeMinutes: number;
  whatHappened: string;
  whyItHappened: string;
  affectedRegionsAndSectors: string;
  economicConsequences: string;
  marketAndBusinessImpact: string;
  learnerTakeaway: string;
  verifiedFacts: string[];
  expertPerspectives: string[];
  possibleScenarios: string[];
}

export interface TechPortfolioProject {
  id: string;
  userId: string;
  authorName: string;
  title: string;
  track: string;
  description: string;
  stack: string[];
  liveOrRepoUrl: string;
  milestonesCompleted: number;
  totalMilestones: number;
  createdAt: string;
}

export interface BusinessSimulationRecord {
  id: string;
  name: string;
  productType: string;
  unitPrice: number;
  unitCost: number;
  fixedMonthlyCost: number;
  marketingBudget: number;
  cac: number;
  monthlyLeads: number;
  conversionRatePct: number;
  createdAt: string;
}

export interface FeedbackItem {
  id: string;
  userId: string;
  authorName: string;
  type: 'Suggestion' | 'Bug Report' | 'Lesson Request' | 'Feature Request' | 'Content Report';
  moduleName: string;
  rating: number;
  message: string;
  status: 'Open' | 'Under Review' | 'Planned' | 'Resolved' | 'Moderated';
  createdAt: string;
}

export interface CommunityPoll {
  id: string;
  question: string;
  category: string;
  options: { id: string; label: string; votes: number }[];
  votedUserIds: string[];
}

export interface UserPreferences {
  ageBracket: AgeBracket;
  parentalConsentConfirmed: boolean;
  guardianEmail?: string;
  learningGoals: string[];
  experienceLevel: LessonLevel;
  privacyHideFromLeaderboard: boolean;
  onboardingCompleted: boolean;
}

export interface UserProgress {
  xp: number;
  streakDays: number;
  lastActiveDate: string;
  completedLessonIds: string[];
  savedLessonIds: string[];
  quizScores: Record<string, number>;
  completedChallengeIds: string[];
  moduleRatings: Record<string, number>;
}

export interface MentorMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  contextModule?: string;
  createdAt: string;
}

export interface CareerGuide {
  id: string;
  slug: string;
  title: string;
  domain: 'Finance & Markets' | 'Technology & AI' | 'Entrepreneurship & Product' | 'Economics & Policy';
  subtitle: string;
  summary: string;
  entryRoles: string[];
  compensationRangeInr: string;
  coreSkills: string[];
  recommendedNexoraModules: string[];
  ninetyDayRoadmap: { phase: string; focus: string; actions: string[] }[];
  interviewTips: string[];
  dayInTheLife: string;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  createdAt: string;
  preferences: UserPreferences;
  progress: UserProgress;
  paperTrading: PaperTradingState;
  businessSimulations: BusinessSimulationRecord[];
  techProjects: TechPortfolioProject[];
  mentorChatHistory: MentorMessage[];
}

export interface PublicLeaderboardEntry {
  rank: number;
  displayName: string;
  level: number;
  xp: number;
  streakDays: number;
  knowledgeScore: number;
  isCurrentUser: boolean;
}
