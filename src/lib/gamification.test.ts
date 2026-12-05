import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateKnowledgeScore, calculateLevelFromXp, getEarnedBadges } from './gamification';
import { UserProgress } from '../types/nexora';

test('calculateLevelFromXp computes level and progress percentage', () => {
  const lvl1 = calculateLevelFromXp(250);
  assert.equal(lvl1.level, 1);
  assert.equal(lvl1.progressPct, 50);

  const lvl3 = calculateLevelFromXp(1250);
  assert.equal(lvl3.level, 3);
  assert.equal(lvl3.title, 'Market Analyst');
});

test('calculateKnowledgeScore and badges reflect progress accurately', () => {
  const progress: UserProgress = {
    xp: 600,
    streakDays: 7,
    lastActiveDate: '2026-12-05',
    completedLessonIds: ['fl-1', 'fl-2', 'fl-3', 'fl-4', 'fl-5'],
    savedLessonIds: [],
    quizScores: { 'fl-1': 100, 'fl-2': 80 },
    completedChallengeIds: [],
    moduleRatings: {},
  };

  const score = calculateKnowledgeScore(progress, 10);
  assert.ok(score >= 50 && score <= 100);

  const badges = getEarnedBadges({
    progress,
    tradeCount: 2,
    journalCount: 1,
    projectCount: 1,
  });
  assert.equal(badges.every((b) => b.earned), true);
});
