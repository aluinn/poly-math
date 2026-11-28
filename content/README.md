# Polymath content guide

All lessons live in this folder as plain JSON files. **You never need to touch code to add a lesson.**
Save a file here and the app picks it up (if `npm run dev` is running it refreshes by itself).

```
content/
├─ subjects.json                 ← the 8 subjects (name, icon, accent colour)
├─ philosophy/
│  ├─ unit-1-knowledge-and-doubt.json   ← one file = one UNIT (4 lessons)
│  └─ unit-2-right-and-wrong.json
├─ politics/ …
└─ (maths, economics, history, science, logic, literature)
```

**Structure:** Subject → Units → Lessons → Questions.
The order of files (alphabetical) and of lessons inside a file is the order on the learning path, so name unit files `unit-1-…`, `unit-2-…`, `unit-3-…`.

A broken file never crashes the app: `npm run dev` / `npm run build` runs a checker first and tells you the exact file and question to fix.

---

## A unit file

```json
{
  "id": "phil-3",
  "subject": "philosophy",
  "title": "Mind & Self",
  "description": "What are minds, and what is a person?",
  "lessons": [ { …lesson… }, { …lesson… }, { …lesson… }, { …lesson… } ]
}
```

| Field | Rules |
|---|---|
| `id` | Unique across all units. Convention: short subject code + number (`phil-3`). |
| `subject` | Must match the folder and an `id` in `subjects.json`. |
| `title`, `description` | Shown on the unit banner on the path. |
| `lessons` | Aim for 4 per unit. |

## A lesson

```json
{
  "id": "phil-mind-body",
  "title": "The Mind–Body Problem",
  "blurb": "How can thoughts live in a physical brain?",
  "intro": "Optional. 2–4 sentences shown before the first question.",
  "questions": [ … 5 or 6 questions … ],
  "goDeeper": {
    "title": "Stanford Encyclopedia of Philosophy: “Dualism”",
    "kind": "sep",
    "url": "https://plato.stanford.edu/entries/dualism/",
    "note": "Optional one-line suggestion."
  }
}
```

| Field | Rules |
|---|---|
| `id` | **Globally unique and permanent.** Spaced repetition remembers questions by lesson id + position, so don't rename ids or reorder questions in a lesson people have already played (add new questions at the end instead). |
| `title`, `blurb` | Title on the path; one-sentence teaser. |
| `intro` | Optional context paragraph. |
| `questions` | 4–8 questions (5–6 is ideal for a 3–5 minute lesson). Mix types. |
| `goDeeper` | Required. `kind` is one of `book`, `essay`, `sep`, `wikipedia`, `video`, `other`. `url` and `note` are optional. |

---

## The 7 question types

**Every question needs `type`, `prompt` and `explanation`.** The explanation is shown after the answer, whether right or wrong, so make it teach something (a sentence or two).

Multiple-choice options are **shuffled by the app**, so never write "the first option" or "all of the above" in an explanation.

### 1. `mcq` — multiple choice
```json
{ "type": "mcq", "prompt": "What is the Socratic method?",
  "options": ["Lecturing", "Probing questions", "Memorising", "Debating to win"],
  "answer": 1,
  "explanation": "…" }
```
`answer` is the **position of the correct option, starting from 0**. 2–5 options.

### 2. `tf` — true / false
```json
{ "type": "tf", "prompt": "Socrates wrote many books.", "answer": false, "explanation": "…" }
```

### 3. `match` — match pairs (concept ↔ definition, thinker ↔ idea)
```json
{ "type": "match", "prompt": "Match each term with its meaning.",
  "pairs": [ { "left": "Elenchus", "right": "Cross-examination" },
             { "left": "Aporia",   "right": "Puzzlement" },
             { "left": "Maieutics","right": "Midwifery of ideas" } ],
  "explanation": "…" }
```
3–5 pairs. Keep the right-hand texts short (they sit in a narrow column).

### 4. `order` — put the steps in order
```json
{ "type": "order", "prompt": "Put the proof in order.",
  "items": ["Assume the opposite", "Derive a contradiction", "Conclude the claim is true"],
  "explanation": "…" }
```
Write `items` **in the correct order**; the app shuffles them. 3–6 items. Great for proofs and historical sequences.

### 5. `fill` — fill in the blank
```json
{ "type": "fill", "prompt": "Kant's principle is the categorical ___.",
  "answer": "imperative",
  "bank": ["imperative", "decree", "maxim", "habit"],
  "accept": ["Imperative"],
  "explanation": "…" }
```
The prompt must contain `___` (three underscores). `bank` is optional: with a bank the learner taps a word; without it they type. If you give a `bank`, it must include the `answer`. `accept` lists other spellings that count (matching ignores case, punctuation and a leading “the/a/an”).

### 6. `fallacy` — spot the fallacy (works for any “what's wrong here?” question)
```json
{ "type": "fallacy", "prompt": "Which fallacy is this?",
  "argument": "“Don't trust his recycling plan — he once left a tap running.”",
  "options": ["Ad hominem", "Straw man", "Red herring", "False dilemma"],
  "answer": 0,
  "explanation": "…" }
```
Like `mcq`, but the `argument` is shown in a highlighted quote box.

### 7. `numeric` — short numeric answer
```json
{ "type": "numeric", "prompt": "What is 2 × 3 × 5 × 7 + 1?",
  "answer": 211, "tolerance": 0, "unit": "optional label",
  "explanation": "…" }
```
`tolerance` (optional) is how far off is still correct, e.g. `0.005` for a rounded probability. The learner can type `1/4`, `25%`, `0.25` or `1,000`.

---

## Style guide (how the starter content is written)

* **Intelligent beginner.** Never use jargon without defining it the first time.
* **Accurate.** Check dates, names and numbers. If something is debated, say so.
* **Neutral on contested topics.** For politics and other disputed subjects, give the strongest case each side makes for itself, and teach the *structure* of the disagreement rather than a verdict.
* **Explanations teach.** Even for a right answer, add something the learner didn't know.
* **Vary the types** within a lesson, and avoid always putting the right answer in the same position.
* **Short.** A lesson should take 3–5 minutes (about 5–6 questions).

---

## Asking Claude to write a new unit

Open Claude Code in this folder and paste something like this:

> Read `content/README.md` and one existing unit in `content/philosophy/` for tone and format. Then write a new unit file `content/philosophy/unit-3-mind-and-self.json` with 4 lessons on: the mind–body problem, personal identity, free will, and the Chinese Room argument. Each lesson: an intro, 5–6 mixed-type questions with explanations that teach, and a "Go deeper" reading. Pitch it at an intelligent beginner and be neutral on contested points. When done, run `npm run content` and `npm test` and fix anything they report.

To add a **whole new subject**, add an entry to `subjects.json` (pick an `id`, `name`, `tagline`, an emoji `icon` and a hex `color`), create a folder with the same `id`, and add unit files. Run `npm run icons` if you want the app icon to include the new subject's colour.
