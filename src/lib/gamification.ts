import { UserProgress } from '../types/nexora';

export interface BadgeDefinition {
  id: string;
  title: string;
  description: string;
  earned: boolean;
}

export function calculateLevelFromXp(xp: number): {
  level: number;
  title: string;
  currentLevelXp: number;
  nextLevelXp: number;
  progressPct: number;
} {
  const safeXp = Math.max(0, Math.floor(xp));
  const level = Math.floor(safeXp / 500) + 1;
  const currentLevelXp = safeXp % 500;
  const nextLevelXp = 500;
  const progressPct = Math.round((currentLevelXp / nextLevelXp) * 100);

  const titles = [
    'Capital Apprentice',
    'Budget Strategist',
    'Market Analyst',
    'Venture Builder',
    'Macro Thinker',
    'Portfolio Architect',
    'NEXORA Fellow',
  ];
  const title = titles[Math.min(titles.length - 1, level - 1)];

  return { level, title, currentLevelXp, nextLevelXp, progressPct };
}

export function calculateKnowledgeScore(progress: UserProgress, totalLessons: number): number {
  const completedCount = progress.completedLessonIds.length;
  const completionRatio = totalLessons > 0 ? completedCount / totalLessons : 0;
  const quizValues = Object.values(progress.quizScores);
  const avgQuiz =
    quizValues.length > 0
      ? quizValues.reduce((sum, s) => sum + s, 0) / quizValues.length
      : 0;

  // Weighted: 55% curriculum completion, 35% quiz mastery, 10% streak consistency (capped at 14 days)
  const streakBonus = Math.min(1, progress.streakDays / 14) * 10;
  const score = Math.round(completionRatio * 55 + (avgQuiz / 100) * 35 + streakBonus);
  return Math.max(0, Math.min(100, score));
}

export function getEarnedBadges(params: {
  progress: UserProgress;
  tradeCount: number;
  journalCount: number;
  projectCount: number;
}): BadgeDefinition[] {
  const { progress, tradeCount, journalCount, projectCount } = params;
  return [
    {
      id: 'first-lesson',
      title: 'Foundation Builder',
      description: 'Complete your first academy lesson and pass its quiz.',
      earned: progress.completedLessonIds.length >= 1,
    },
    {
      id: 'five-lessons',
      title: 'Disciplined Scholar',
      description: 'Complete 5 lessons across NEXORA academies.',
      earned: progress.completedLessonIds.length >= 5,
    },
    {
      id: 'paper-trader',
      title: 'Virtual Market Entrant',
      description: 'Execute at least 1 simulated trade in the Paper Trading Lab.',
      earned: tradeCount >= 1,
    },
    {
      id: 'reflective-trader',
      title: 'Risk Journaler',
      description: 'Document your trade thesis and risk notes in the Trading Journal.',
      earned: journalCount >= 1,
    },
    {
      id: 'digital-creator',
      title: 'Digital Shipper',
      description: 'Publish a digital product or prototype in the Tech Creation Lab.',
      earned: projectCount >= 1,
    },
    {
      id: 'streak-master',
      title: '7-Day Momentum',
      description: 'Maintain an active 7-day learning streak.',
      earned: progress.streakDays >= 7,
    },
  ];
}
