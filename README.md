<div align="center">

# Polymath

**Short daily lessons that make you measurably more educated.**
Philosophy · Politics · Mathematics · Economics · History · Science · Logic · Literature

![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=nextdotjs)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178c6?logo=typescript&logoColor=white)
![Tailwind](https://img.shields.io/badge/Tailwind-4-38bdf8?logo=tailwindcss&logoColor=white)
![PWA](https://img.shields.io/badge/PWA-installable%20%26%20offline-a78bfa)
![Tests](https://img.shields.io/badge/tests-16%20passing-5fc08a)

<img src="docs/screenshots/hero.png" alt="Polymath on iPhone: skill path, a lesson question, the lesson-complete screen and the profile page" width="100%">

</div>

---

Polymath is a Duolingo-style learning app for a broad general education. Each lesson takes 3–5 minutes. Streaks, XP, a daily goal and spaced-repetition review keep you coming back, and a knowledge map shows how well-rounded you're becoming.

It installs as an app on **iPhone** and **Mac**, works **offline**, and needs **no account or backend**. Your progress lives on your device.

## Features

| | |
|---|---|
| 🗺️ **Skill paths** | One path per subject with locked, available and completed lessons. A winding vertical path on phones; horizontal unit rows on laptops. |
| 🧠 **7 question types** | Multiple choice · true/false · match pairs · order the steps · fill in the blank · spot the fallacy · numeric answer. Every answer shows an explanation, right or wrong. |
| 🔥 **Streaks & goals** | XP, daily streak, 5/10/20 XP daily goal, streak freezes (earn one every 7 days), and a celebration screen. |
| 🔁 **Spaced repetition** | Missed questions enter a review queue and return on an SM-2 style schedule (1 day → 6 days → ×ease). |
| 📈 **Profile** | Streak calendar, XP per subject and an 8-axis "knowledge map" radar chart. |
| ⚙️ **Settings** | Daily goal, dark/light mode, sound, backup export/import as JSON, reset. |
| 📴 **Offline PWA** | Add to Home Screen (iOS) or Add to Dock / Install (Mac). Every lesson is cached for offline use. |
| ✍️ **Content as JSON** | Add a lesson by editing a plain text file in [`content/`](content/README.md). No code needed. |

## Screenshots

<table>
<tr>
<td width="50%"><img src="docs/screenshots/desktop-home.png" alt="Laptop home screen with horizontal unit rows and a side panel"><br><sub><b>Laptop</b>: each unit is a horizontal row, with stats, Daily Review and subject progress in a side panel.</sub></td>
<td width="50%"><img src="docs/screenshots/desktop-profile.png" alt="Profile page with stats, knowledge map and streak calendar"><br><sub><b>Profile</b>: knowledge map and streak calendar.</sub></td>
</tr>
<tr>
<td><img src="docs/screenshots/desktop-home-light.png" alt="Home screen in light mode"><br><sub><b>Light mode</b> (dark is the default).</sub></td>
<td align="center"><img src="docs/screenshots/mobile-review.png" alt="Daily Review question on iPhone" width="40%"><br><sub><b>Daily Review</b>: missed questions come back on a schedule.</sub></td>
</tr>
</table>

## What you can learn

Eight subjects, each with 2 units of 4 lessons (**64 lessons, 335 questions**), pitched at an intelligent beginner. Contested topics present the strongest case from each side.

| Subject | Unit 1 | Unit 2 |
|---|---|---|
| 🦉 **Philosophy** | Socratic method · Plato's cave · Descartes' cogito · Hume on causation | Kant · Mill · Aristotle's virtue ethics · the trolley problem |
| 🏛️ **Politics** | Hobbes · Locke · Rousseau · where left and right come from | How a UK bill becomes law · electoral systems · the uncodified constitution · separation of powers |
| ∑ **Mathematics** | Logic · sets · proof basics · proof by contradiction | Probability · expected value · calculus (rates, accumulation) |
| 📈 **Economics** | Opportunity cost · supply & demand · elasticity · externalities | Inflation · central banks · game theory · comparative advantage |
| 📜 **History** | Athens · Rome · the Black Death · Magna Carta | Printing & the Reformation · French Revolution · Industrial Revolution · causes of WWI |
| 🔬 **Science** | Falsification · Kuhn · experiments · replication | Evolution · germ theory · Copernican revolution · plate tectonics |
| 🧩 **Logic** | Premises & conclusions · validity vs soundness · deduction vs induction · necessary vs sufficient | Fallacies (two lessons) · Bayesian updating · base rates |
| 📖 **Literature** | Narrative voice · plot · metaphor & symbol · irony | The *Odyssey* · *Hamlet* · *Pride and Prejudice* · *Nineteen Eighty-Four* |

Every lesson ends with a **Go deeper** reading (book, essay, SEP or Wikipedia entry).

## Getting started

You need [Node.js](https://nodejs.org) 20 or newer.

```bash
git clone https://github.com/aluinn/poly-math.git
cd poly-math
npm install
npm run dev        # http://localhost:3000, auto-refreshes and watches /content
```

| Command | What it does |
|---|---|
| `npm run dev` | Start the app for development. Lessons you add or edit appear instantly. |
| `npm test` | Run 16 automated tests (game rules, plus every one of the 335 questions). |
| `npm run content` | Check your lesson files and report mistakes in plain English. |
| `npm run build` | Make the production build (what Vercel runs). |
| `npm run icons` | Redraw the app icons. |
| `npm run artifact` | Bundle the whole app (all lessons included) into one self-contained file, `dist-artifact/polymath.html`, for publishing as a Claude artifact. |

## Install it as an app

**iPhone:** open the site in **Safari** → Share → **Add to Home Screen**.
**Mac:** Safari → File → **Add to Dock**, or Chrome → the install icon in the address bar → **Install**.

## Add your own lessons

Lessons are plain JSON in [`content/`](content). One file is one unit of 4 lessons:

```json
{
  "type": "mcq",
  "prompt": "What is the Socratic method, at its heart?",
  "options": ["Memorising lectures", "Probing questions", "Winning debates", "Writing essays"],
  "answer": 1,
  "explanation": "The method works by questioning: someone states a confident claim, and Socrates asks follow-up questions until hidden assumptions come into view."
}
```

Save the file and the app refreshes. If you make a mistake, the checker names the exact file and question. The full format for all 7 question types, a style guide, and a prompt for asking Claude to write a whole new unit are in **[content/README.md](content/README.md)**.

## The rules of the game

* **XP:** 2 per correct first-try answer, +5 for completing a lesson the first time, +5 for a perfect score. Review answers earn 1 XP each.
* **Streak:** completing any lesson or review counts the day, at your local midnight. Missing a day spends a **streak freeze**; with none left, the streak resets. You start with 1 freeze and earn another every 7 streak days (max 2).
* **Review:** a wrong answer joins the review queue. Right in review → next review in 1 day, then 6, then ×ease. Wrong → back to 1 day.

All of this lives in [`lib/progress.ts`](lib/progress.ts) and [`lib/srs.ts`](lib/srs.ts) and is covered by tests.

## How it's built

```
content/      Lessons (JSON) and the lesson-format guide
app/          Screens: Home, lesson player, Review, Profile, Settings, PWA manifest
components/   Path map, the 7 question types, quiz runner, celebration, radar chart
lib/          Progress rules, spaced repetition, grading, storage, shared state
public/sw.js  Service worker: caches every page and its code for offline use
scripts/      Content checker/bundler, dev launcher, icon generator
tests/        Automated tests
```

* **Next.js (App Router) + TypeScript + Tailwind CSS 4 + Framer Motion**
* **Storage layer:** all saving goes through the three methods of `ProgressStorage` in [`lib/storage.ts`](lib/storage.ts). It uses `localStorage` today; swapping in Supabase means changing one line.
* **Content pipeline:** `scripts/build-content.mjs` validates every lesson, then bundles them into the app so everything works offline.

## Deploying

Push to GitHub, then on [vercel.com](https://vercel.com) choose **Add New → Project**, import this repository and click **Deploy**. The defaults work as they are, and every later `git push` redeploys automatically.

## Roadmap

The code is already structured for these, but they are not built:

- [ ] Supabase sign-in and sync across devices (implement `ProgressStorage`)
- [ ] Native Mac app with Tauri
- [ ] AI-generated lessons on any topic (lessons are validated JSON with a documented schema)
- [ ] Leaderboards with friends (XP per day is already tracked)

## Notes

* Progress is stored per device and per app. The iPhone home-screen app and Safari keep separate copies, so use **Settings → Export / Import** to move progress between them.
* iPhones don't let websites trigger vibration, so the "haptic" feel there comes from button animations and sound. Android does vibrate.
* The lesson content was written to be accurate, but please check anything you plan to rely on. Spotted a mistake? Fix the JSON and open a pull request.
