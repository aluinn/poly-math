// Reads every lesson file in /content, CHECKS it for mistakes, and bundles it
// into lib/content.generated.ts (so the app works offline) plus a list of pages
// for the offline cache. Runs automatically before `npm run dev` and `npm run build`.
//
// If a lesson file has a mistake, this prints a friendly message saying exactly
// which file and question to fix, and stops the build.

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const contentDir = path.join(root, "content");

const watch = process.argv.includes("--watch");

/** Returns true if the content is valid and was bundled. */
function build() {
const errors = [];
const err = (where, msg) => errors.push(`  ✗ ${where}: ${msg}`);

const subjects = JSON.parse(fs.readFileSync(path.join(contentDir, "subjects.json"), "utf8"));

const isStr = (v) => typeof v === "string" && v.trim().length > 0;
const isNum = (v) => typeof v === "number" && Number.isFinite(v);

function checkQuestion(q, where) {
  if (!q || typeof q !== "object") return err(where, "question must be an object");
  if (!isStr(q.explanation)) err(where, "needs a non-empty \"explanation\"");
  if (!isStr(q.prompt)) err(where, "needs a non-empty \"prompt\"");
  switch (q.type) {
    case "mcq":
    case "fallacy":
      if (q.type === "fallacy" && !isStr(q.argument)) err(where, "fallacy needs an \"argument\"");
      if (!Array.isArray(q.options) || q.options.length < 2 || q.options.length > 5)
        err(where, "\"options\" must be a list of 2-5 strings");
      else if (!Number.isInteger(q.answer) || q.answer < 0 || q.answer >= q.options.length)
        err(where, "\"answer\" must be the number (starting at 0) of the correct option");
      else if (new Set(q.options).size !== q.options.length) err(where, "options must be distinct");
      break;
    case "tf":
      if (typeof q.answer !== "boolean") err(where, "\"answer\" must be true or false");
      break;
    case "match":
      if (!Array.isArray(q.pairs) || q.pairs.length < 3 || q.pairs.length > 5)
        err(where, "\"pairs\" must have 3-5 items");
      else if (q.pairs.some((p) => !isStr(p.left) || !isStr(p.right)))
        err(where, "every pair needs \"left\" and \"right\"");
      break;
    case "order":
      if (!Array.isArray(q.items) || q.items.length < 3 || q.items.length > 6)
        err(where, "\"items\" must have 3-6 steps, written in the correct order");
      break;
    case "fill":
      if (!isStr(q.answer)) err(where, "\"answer\" must be a string");
      if (!String(q.prompt).includes("___")) err(where, "prompt must contain ___ (three underscores) for the blank");
      if (q.bank && !q.bank.includes(q.answer)) err(where, "\"bank\" must include the correct answer");
      break;
    case "numeric":
      if (!isNum(q.answer)) err(where, "\"answer\" must be a number");
      break;
    default:
      err(where, `unknown question type "${q.type}" (use mcq, tf, match, order, fill, fallacy or numeric)`);
  }
}

const units = [];
const seenLessons = new Set();
const seenUnits = new Set();

for (const subject of subjects) {
  const dir = path.join(contentDir, subject.id);
  if (!fs.existsSync(dir)) continue;
  const files = fs.readdirSync(dir).filter((f) => f.endsWith(".json")).sort();
  for (const f of files) {
    const rel = `content/${subject.id}/${f}`;
    let unit;
    try {
      unit = JSON.parse(fs.readFileSync(path.join(dir, f), "utf8"));
    } catch (e) {
      err(rel, `not valid JSON (${e.message}). Check for a missing comma or quote.`);
      continue;
    }
    if (unit.subject !== subject.id) err(rel, `"subject" should be "${subject.id}"`);
    if (!isStr(unit.id)) err(rel, "unit needs an \"id\"");
    if (seenUnits.has(unit.id)) err(rel, `duplicate unit id "${unit.id}"`);
    seenUnits.add(unit.id);
    if (!isStr(unit.title)) err(rel, "unit needs a \"title\"");
    if (!Array.isArray(unit.lessons) || unit.lessons.length === 0) {
      err(rel, "unit needs a \"lessons\" list");
      continue;
    }
    for (const l of unit.lessons) {
      const lw = `${rel} → lesson "${l.id}"`;
      if (!isStr(l.id)) err(rel, "a lesson is missing its \"id\"");
      if (seenLessons.has(l.id)) err(lw, "duplicate lesson id");
      seenLessons.add(l.id);
      if (!isStr(l.title)) err(lw, "needs a \"title\"");
      if (!isStr(l.blurb)) err(lw, "needs a \"blurb\"");
      if (!l.goDeeper || !isStr(l.goDeeper.title)) err(lw, "needs a \"goDeeper\" with a \"title\"");
      if (!Array.isArray(l.questions) || l.questions.length < 4) {
        err(lw, "needs at least 4 questions");
        continue;
      }
      l.questions.forEach((q, i) => checkQuestion(q, `${lw} → question ${i + 1}`));
    }
    units.push(unit);
  }
}

if (errors.length) {
  console.error("\nPolymath found problems in your lesson files:\n");
  console.error(errors.join("\n"));
  console.error(`\n${errors.length} problem(s). Fix them and save again.\n`);
  return false;
}

const out = `// AUTO-GENERATED by scripts/build-content.mjs — do not edit by hand.
// Edit the files in /content instead.
import type { Subject, Unit } from "./types";

export const SUBJECTS: Subject[] = ${JSON.stringify(subjects, null, 1)};

export const UNITS: Unit[] = ${JSON.stringify(units)};
`;
fs.writeFileSync(path.join(root, "lib", "content.generated.ts"), out);

// Pages the offline cache should grab up front.
const pages = ["/", "/profile", "/settings", "/review"];
for (const u of units) for (const l of u.lessons) pages.push(`/lesson/${l.id}`);
fs.mkdirSync(path.join(root, "public"), { recursive: true });
fs.writeFileSync(path.join(root, "public", "precache.json"), JSON.stringify(pages));

const nLessons = units.reduce((n, u) => n + u.lessons.length, 0);
const nQuestions = units.reduce((n, u) => n + u.lessons.reduce((m, l) => m + l.questions.length, 0), 0);
console.log(`✓ Content OK: ${units.length} units, ${nLessons} lessons, ${nQuestions} questions`);
return true;
}

if (watch) {
  // Dev mode: re-check and re-bundle whenever a file in /content is saved.
  build();
  let timer;
  fs.watch(contentDir, { recursive: true }, () => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      console.log("↻ content changed…");
      build();
    }, 150);
  });
  console.log("👀 Watching /content for changes (Ctrl+C to stop)");
} else if (!build()) {
  process.exit(1);
}
