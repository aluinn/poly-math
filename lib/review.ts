import type { Progress } from "./types";
import { getQuestionById } from "./content";
import { isDue } from "./srs";

/** Ids of review items that are due today (or overdue) AND still exist in the content. */
export function dueReviewIds(p: Progress, today: string): string[] {
  return Object.values(p.review)
    .filter((r) => isDue(r, today) && getQuestionById(r.id))
    .sort((a, b) => (a.due < b.due ? -1 : a.due > b.due ? 1 : 0))
    .map((r) => r.id);
}

/** When is the next review coming up (if nothing is due now)? */
export function nextDueDate(p: Progress): string | null {
  const dates = Object.values(p.review)
    .filter((r) => getQuestionById(r.id))
    .map((r) => r.due)
    .sort();
  return dates[0] ?? null;
}

export const REVIEW_SESSION_SIZE = 8;
