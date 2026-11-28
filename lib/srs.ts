import type { ReviewItem } from "./types";
import { addDays } from "./dates";

/**
 * Simple spaced repetition, based on the SM-2 algorithm (the one behind Anki).
 *
 * Idea: the better you know something, the longer we wait before asking again.
 *  - Get it right: next review in 1 day, then 6 days, then ×ease each time.
 *  - Get it wrong: back to 1 day, and it becomes a little "harder" (lower ease).
 */

export function newReviewItem(id: string, today: string): ReviewItem {
  return { id, ease: 2.5, interval: 0, reps: 0, lapses: 0, due: today };
}

export function gradeReview(item: ReviewItem, correct: boolean, today: string): ReviewItem {
  if (correct) {
    const reps = item.reps + 1;
    const interval =
      reps === 1 ? 1 : reps === 2 ? 6 : Math.max(1, Math.round(item.interval * item.ease));
    return { ...item, reps, interval, due: addDays(today, interval) };
  }
  return {
    ...item,
    reps: 0,
    interval: 1,
    lapses: item.lapses + 1,
    ease: Math.max(1.3, item.ease - 0.2),
    due: addDays(today, 1),
  };
}

export function isDue(item: ReviewItem, today: string): boolean {
  return item.due <= today;
}

/** A review item that has been answered correctly 4+ times in a row counts as "learned". */
export function isLearned(item: ReviewItem): boolean {
  return item.reps >= 4;
}
