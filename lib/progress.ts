import type { Progress, SubjectId } from "./types";
import { addDays, diffDays } from "./dates";
import { gradeReview, newReviewItem } from "./srs";

// ---------- The rules of the game, in one place ----------

export const XP_PER_CORRECT = 2;
export const XP_LESSON_BONUS = 5;
export const XP_PERFECT_BONUS = 5;
export const XP_PER_REVIEW_CORRECT = 1;
export const MAX_FREEZES = 2;
export const STREAK_DAYS_PER_FREEZE = 7; // earn a streak freeze every 7 days of streak

export function defaultProgress(): Progress {
  return {
    version: 1,
    xp: 0,
    xpBySubject: {},
    xpByDate: {},
    streak: { current: 0, longest: 0, lastActive: null },
    freezes: 1, // everyone starts with one
    freezeLog: [],
    lessons: {},
    review: {},
    settings: { dailyGoal: 10, theme: "dark", sound: true, haptics: true },
  };
}

/**
 * Run when the app opens. If you missed days, a streak freeze is spent for each
 * missed day. Not enough freezes? The streak resets to 0.
 */
export function reconcileStreak(p: Progress, today: string): Progress {
  const last = p.streak.lastActive;
  if (!last || p.streak.current === 0) return p;
  const gap = diffDays(last, today); // 1 = yesterday (fine), 0 = today (fine)
  if (gap <= 1) return p;
  const missed = gap - 1;
  if (p.freezes >= missed) {
    const used = Array.from({ length: missed }, (_, i) => addDays(last, i + 1));
    return {
      ...p,
      freezes: p.freezes - missed,
      freezeLog: [...p.freezeLog, ...used],
      // pretend we were active yesterday so today's activity continues the streak
      streak: { ...p.streak, lastActive: addDays(today, -1) },
    };
  }
  return { ...p, streak: { ...p.streak, current: 0 } };
}

/** Add XP + count today as an active day. */
function addActivity(p: Progress, today: string, xp: number, subject?: SubjectId): Progress {
  let streak = p.streak;
  let freezes = p.freezes;
  if (streak.lastActive !== today) {
    const continued = streak.lastActive && diffDays(streak.lastActive, today) === 1;
    const current = continued ? streak.current + 1 : 1;
    streak = { current, longest: Math.max(streak.longest, current), lastActive: today };
    if (current > 0 && current % STREAK_DAYS_PER_FREEZE === 0) {
      freezes = Math.min(MAX_FREEZES, freezes + 1);
    }
  }
  return {
    ...p,
    xp: p.xp + xp,
    xpBySubject: subject
      ? { ...p.xpBySubject, [subject]: (p.xpBySubject[subject] ?? 0) + xp }
      : p.xpBySubject,
    xpByDate: { ...p.xpByDate, [today]: (p.xpByDate[today] ?? 0) + xp },
    streak,
    freezes,
  };
}

export interface LessonOutcome {
  /** Per-question: was it right first time? Same order as the lesson's questions. */
  results: boolean[];
  /** ids like "lesson-id#2" for each question, same order */
  questionIds: string[];
}

export function lessonXp(correct: number, total: number, firstTime: boolean): number {
  let xp = correct * XP_PER_CORRECT;
  if (firstTime) xp += XP_LESSON_BONUS;
  if (correct === total) xp += XP_PERFECT_BONUS;
  return xp;
}

export function applyLessonResult(
  p: Progress,
  lessonId: string,
  subject: SubjectId,
  outcome: LessonOutcome,
  today: string,
): { progress: Progress; xpGained: number; firstTime: boolean } {
  const total = outcome.results.length;
  const correct = outcome.results.filter(Boolean).length;
  const prev = p.lessons[lessonId];
  const firstTime = !prev;
  const xpGained = lessonXp(correct, total, firstTime);

  // Wrong answers go into the review queue (due today).
  const review = { ...p.review };
  outcome.results.forEach((ok, i) => {
    const id = outcome.questionIds[i];
    if (!ok && !review[id]) review[id] = newReviewItem(id, today);
    else if (!ok && review[id]) review[id] = gradeReview(review[id], false, today);
  });

  let next: Progress = {
    ...p,
    review,
    lessons: {
      ...p.lessons,
      [lessonId]: {
        completions: (prev?.completions ?? 0) + 1,
        bestScore: Math.max(prev?.bestScore ?? 0, correct / total),
        lastDate: today,
      },
    },
  };
  next = addActivity(next, today, xpGained, subject);
  return { progress: next, xpGained, firstTime };
}

export function applyReviewResult(
  p: Progress,
  results: { id: string; correct: boolean }[],
  today: string,
): { progress: Progress; xpGained: number } {
  const review = { ...p.review };
  let xpGained = 0;
  for (const r of results) {
    const item = review[r.id];
    if (!item) continue;
    review[r.id] = gradeReview(item, r.correct, today);
    if (r.correct) xpGained += XP_PER_REVIEW_CORRECT;
  }
  const next = addActivity({ ...p, review }, today, xpGained);
  return { progress: next, xpGained };
}

export function todayXp(p: Progress, today: string): number {
  return p.xpByDate[today] ?? 0;
}

/** Streak to DISPLAY: it only counts if you were active today or yesterday. */
export function liveStreak(p: Progress, today: string): number {
  const last = p.streak.lastActive;
  if (!last) return 0;
  return diffDays(last, today) <= 1 ? p.streak.current : 0;
}
