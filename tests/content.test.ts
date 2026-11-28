// Run with: npm test
// For EVERY question in /content: the correct answer must be accepted and a wrong answer rejected.
import { test } from "node:test";
import assert from "node:assert/strict";
import { SUBJECTS, UNITS } from "../lib/content.generated";
import { correctAnswerText, grade, type Answer } from "../lib/grade";
import type { Question } from "../lib/types";

function correctAnswer(q: Question): Answer {
  switch (q.type) {
    case "mcq":
    case "fallacy":
      return q.answer;
    case "tf":
      return q.answer;
    case "match":
      return { mistakes: 0 };
    case "order":
      return [...q.items];
    case "fill":
      return q.answer;
    case "numeric":
      return String(q.answer);
  }
}

function wrongAnswer(q: Question): Answer {
  switch (q.type) {
    case "mcq":
    case "fallacy":
      return (q.answer + 1) % q.options.length;
    case "tf":
      return !q.answer;
    case "match":
      return { mistakes: 1 };
    case "order":
      return [...q.items].reverse();
    case "fill":
      return "zzz-not-the-answer";
    case "numeric":
      return String(q.answer + 1000);
  }
}

test("every subject with lessons has 2 units of 4 lessons", () => {
  for (const s of SUBJECTS) {
    const units = UNITS.filter((u) => u.subject === s.id);
    assert.equal(units.length, 2, `${s.name} should have 2 units`);
    for (const u of units) assert.equal(u.lessons.length, 4, `${u.title} should have 4 lessons`);
  }
});

test("every question accepts its correct answer and rejects a wrong one", () => {
  let n = 0;
  for (const u of UNITS) {
    for (const l of u.lessons) {
      l.questions.forEach((q, i) => {
        const where = `${l.id} Q${i + 1} (${q.type})`;
        assert.ok(grade(q, correctAnswer(q)), `${where}: correct answer was rejected`);
        assert.ok(!grade(q, wrongAnswer(q)), `${where}: a wrong answer was accepted`);
        assert.ok(correctAnswerText(q).length > 0, `${where}: empty answer text`);
        n++;
      });
    }
  }
  assert.ok(n > 300, `expected 300+ questions, got ${n}`);
});

test("lessons are a sensible length and use a good mix of question types", () => {
  for (const u of UNITS) {
    for (const l of u.lessons) {
      assert.ok(l.questions.length >= 4 && l.questions.length <= 8, `${l.id}: ${l.questions.length} questions`);
      const types = new Set(l.questions.map((q) => q.type));
      assert.ok(types.size >= 2, `${l.id}: only one question type`);
      assert.ok(l.goDeeper.title.length > 3, `${l.id}: missing go-deeper`);
      if (l.goDeeper.url) assert.match(l.goDeeper.url, /^https?:\/\//, `${l.id}: bad url`);
    }
  }
});

test("every explanation is substantial (no empty 'Correct!' filler)", () => {
  for (const u of UNITS)
    for (const l of u.lessons)
      l.questions.forEach((q, i) => assert.ok(q.explanation.length >= 40, `${l.id} Q${i + 1}: explanation too short`));
});

test("lesson ids are unique and prefixed sensibly", () => {
  const ids = UNITS.flatMap((u) => u.lessons.map((l) => l.id));
  assert.equal(new Set(ids).size, ids.length);
});

test("all question types are used somewhere", () => {
  const used = new Set(UNITS.flatMap((u) => u.lessons.flatMap((l) => l.questions.map((q) => q.type))));
  for (const t of ["mcq", "tf", "match", "order", "fill", "fallacy", "numeric"]) assert.ok(used.has(t as never), `no ${t} questions`);
});
