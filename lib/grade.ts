import type { Question } from "./types";

/** What the learner's answer looks like for each question type. */
export type Answer =
  | number // mcq, fallacy: index of chosen option
  | boolean // tf
  | string // fill, numeric (raw text)
  | string[] // order: items in the order the learner placed them
  | { mistakes: number }; // match: how many wrong pairings were tried

const clean = (s: string) =>
  s
    .toLowerCase()
    .replace(/[“”"'’.,;:!?()]/g, "")
    .replace(/^(the|a|an)\s+/, "")
    .replace(/\s+/g, " ")
    .trim();

/** Understands "0.25", "1/4", "25%", "1,000", "-3". Returns NaN if it can't. */
export function parseNumber(raw: string): number {
  let s = raw.trim().replace(/,/g, "").replace(/\s/g, "");
  if (s.endsWith("%")) return parseFloat(s.slice(0, -1)) / 100;
  const frac = s.match(/^(-?\d+(?:\.\d+)?)\/(\d+(?:\.\d+)?)$/);
  if (frac) return parseFloat(frac[1]) / parseFloat(frac[2]);
  s = s.replace(/[^\d.\-eE+]/g, "");
  return s === "" ? NaN : Number(s);
}

export function grade(q: Question, a: Answer): boolean {
  switch (q.type) {
    case "mcq":
    case "fallacy":
      return a === q.answer;
    case "tf":
      return a === q.answer;
    case "match":
      return typeof a === "object" && !Array.isArray(a) && a.mistakes === 0;
    case "order":
      return Array.isArray(a) && a.length === q.items.length && a.every((v, i) => v === q.items[i]);
    case "fill": {
      if (typeof a !== "string") return false;
      const got = clean(a);
      return [q.answer, ...(q.accept ?? [])].some((x) => clean(x) === got);
    }
    case "numeric": {
      if (typeof a !== "string") return false;
      const n = parseNumber(a);
      return Number.isFinite(n) && Math.abs(n - q.answer) <= (q.tolerance ?? 0) + 1e-9;
    }
  }
}

/** The correct answer as readable text, for the feedback panel. */
export function correctAnswerText(q: Question): string {
  switch (q.type) {
    case "mcq":
    case "fallacy":
      return q.options[q.answer];
    case "tf":
      return q.answer ? "True" : "False";
    case "match":
      return q.pairs.map((p) => `${p.left} → ${p.right}`).join("  ·  ");
    case "order":
      return q.items.map((s, i) => `${i + 1}. ${s}`).join("  ");
    case "fill":
      return q.answer;
    case "numeric":
      return `${q.answer}${q.unit ? " " + q.unit : ""}`;
  }
}
