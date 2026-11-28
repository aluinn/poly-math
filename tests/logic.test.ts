// Run with: npm test
// Checks the game rules by simulating days passing.
import { test } from "node:test";
import assert from "node:assert/strict";
import { defaultProgress, applyLessonResult, applyReviewResult, reconcileStreak, liveStreak, lessonXp } from "../lib/progress";
import { gradeReview, newReviewItem } from "../lib/srs";
import { grade, parseNumber } from "../lib/grade";
import { addDays } from "../lib/dates";
import type { Progress, Question } from "../lib/types";

const perfect = (n = 5) => ({ results: Array(n).fill(true), questionIds: Array.from({ length: n }, (_, i) => `l#${i}`) });

function playDay(p: Progress, day: string, lesson = "l1"): Progress {
  const r = reconcileStreak(p, day);
  return applyLessonResult(r, lesson, "philosophy", perfect(), day).progress;
}

test("XP: 2 per correct + 5 first-time + 5 perfect", () => {
  assert.equal(lessonXp(5, 5, true), 20);
  assert.equal(lessonXp(4, 5, true), 13);
  assert.equal(lessonXp(5, 5, false), 15);
});

test("streak grows on consecutive days and not twice in one day", () => {
  let p = defaultProgress();
  p = playDay(p, "2026-03-01");
  p = playDay(p, "2026-03-01", "l2");
  assert.equal(p.streak.current, 1);
  p = playDay(p, "2026-03-02");
  p = playDay(p, "2026-03-03");
  assert.equal(p.streak.current, 3);
  assert.equal(p.streak.longest, 3);
});

test("missing one day spends a streak freeze and keeps the streak", () => {
  let p = defaultProgress(); // starts with 1 freeze
  p = playDay(p, "2026-03-01");
  p = playDay(p, "2026-03-02");
  p = reconcileStreak(p, "2026-03-04"); // skipped the 3rd
  assert.equal(p.freezes, 0);
  assert.deepEqual(p.freezeLog, ["2026-03-03"]);
  assert.equal(liveStreak(p, "2026-03-04"), 2);
  p = playDay(p, "2026-03-04");
  assert.equal(p.streak.current, 3);
});

test("missing more days than you have freezes resets the streak", () => {
  let p = defaultProgress();
  p = playDay(p, "2026-03-01");
  p = playDay(p, "2026-03-02");
  p = reconcileStreak(p, "2026-03-06"); // skipped 3 days, only 1 freeze
  assert.equal(p.streak.current, 0);
  assert.equal(liveStreak(p, "2026-03-06"), 0);
  p = playDay(p, "2026-03-06");
  assert.equal(p.streak.current, 1);
});

test("a 7-day streak earns a freeze (max 2)", () => {
  let p = defaultProgress();
  p.freezes = 0;
  for (let i = 0; i < 7; i++) p = playDay(p, addDays("2026-03-01", i));
  assert.equal(p.streak.current, 7);
  assert.equal(p.freezes, 1);
  for (let i = 7; i < 21; i++) p = playDay(p, addDays("2026-03-01", i));
  assert.equal(p.freezes, 2); // capped
});

test("wrong answers enter the review queue, due today", () => {
  const p = defaultProgress();
  const out = applyLessonResult(p, "l1", "logic", { results: [true, false, true, false], questionIds: ["l1#0", "l1#1", "l1#2", "l1#3"] }, "2026-03-01");
  assert.deepEqual(Object.keys(out.progress.review).sort(), ["l1#1", "l1#3"]);
  assert.equal(out.progress.review["l1#1"].due, "2026-03-01");
});

test("SM-2 style spacing: 1 day, 6 days, then ×ease; a miss resets", () => {
  let item = newReviewItem("x", "2026-03-01");
  item = gradeReview(item, true, "2026-03-01");
  assert.equal(item.interval, 1);
  item = gradeReview(item, true, "2026-03-02");
  assert.equal(item.interval, 6);
  assert.equal(item.due, "2026-03-08");
  item = gradeReview(item, true, "2026-03-08");
  assert.equal(item.interval, 15); // 6 × 2.5
  item = gradeReview(item, false, "2026-03-23");
  assert.equal(item.interval, 1);
  assert.equal(item.reps, 0);
  assert.equal(item.lapses, 1);
  assert.ok(item.ease < 2.5 && item.ease >= 1.3);
});

test("review answers update the schedule and award 1 XP per correct", () => {
  let p = defaultProgress();
  p = applyLessonResult(p, "l1", "logic", { results: [false, false], questionIds: ["l1#0", "l1#1"] }, "2026-03-01").progress;
  const out = applyReviewResult(p, [{ id: "l1#0", correct: true }, { id: "l1#1", correct: false }], "2026-03-02");
  assert.equal(out.xpGained, 1);
  assert.equal(out.progress.review["l1#0"].due, "2026-03-03");
  assert.equal(out.progress.review["l1#1"].due, "2026-03-03");
});

test("numeric grading understands fractions, percentages and commas", () => {
  assert.equal(parseNumber("1/4"), 0.25);
  assert.equal(parseNumber("25%"), 0.25);
  assert.equal(parseNumber("1,000"), 1000);
  assert.equal(parseNumber("-3.5"), -3.5);
  const q: Question = { type: "numeric", prompt: "", explanation: "x", answer: 0.25, tolerance: 0.001 };
  assert.ok(grade(q, "1/4") && grade(q, "25%") && grade(q, ".25") && !grade(q, "0.3"));
});

test("fill-in-the-blank ignores case, punctuation and leading 'the'", () => {
  const q: Question = { type: "fill", prompt: "___", explanation: "x", answer: "social contract", accept: ["The Social Contract"] };
  assert.ok(grade(q, "Social Contract") && grade(q, "the social contract!") && !grade(q, "contract"));
});
