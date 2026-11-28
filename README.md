# Polymath

Short daily lessons across **philosophy, politics, mathematics, economics, history, science, logic and literature**.
Duolingo-style: skill paths, XP, streaks, daily goal, spaced-repetition review. Installs as an app on iPhone and Mac. Works offline.

* Next.js (App Router) + TypeScript + Tailwind + Framer Motion
* No backend or login: progress is stored on the device (see `lib/storage.ts`)
* Lessons are plain JSON in [`content/`](content/README.md)

## Everyday commands

```bash
npm install        # first time only
npm run dev        # start the app at http://localhost:3000 (auto-refreshes, watches /content)
npm test           # 16 automated checks of the game rules and every question
npm run content    # check your lesson files for mistakes
npm run build      # make the production build (what Vercel runs)
npm run icons      # redraw the app icons
```

## Where things are

| Folder | What's in it |
|---|---|
| `content/` | The lessons (edit these!) and [the lesson format](content/README.md) |
| `app/` | The screens: Home (`(main)/page.tsx`), lesson player, Review, Profile, Settings, PWA manifest |
| `components/` | Reusable pieces: path map, the 7 question types (`questions/`), quiz runner, celebration, radar chart |
| `lib/` | The "brain": `progress.ts` (XP/streak/freeze rules), `srs.ts` (spaced repetition), `grade.ts`, `storage.ts` (swappable save layer), `store.tsx` (shared state) |
| `public/sw.js` | The offline service worker |
| `scripts/` | Content checker/bundler, dev launcher, icon generator |
| `tests/` | Automated tests |

## The rules of the game (in `lib/progress.ts`)

* **XP:** 2 per correct answer (first try) + 5 for finishing a lesson the first time + 5 for a perfect score. Review answers earn 1 XP each.
* **Streak:** any lesson or review completed counts the day (your local midnight). Missing a day spends a **streak freeze**; no freeze means the streak resets. Earn a freeze every 7 streak days (max 2; you start with 1).
* **Daily goal:** 5 / 10 / 20 XP; the ring on Home fills as you earn.
* **Review:** a question answered wrongly is added to the review queue. Right in review: next review in 1 day, then 6, then ×ease (SM-2 style). Wrong: back to 1 day.

## Later: structure is ready for

* **Supabase sync/auth:** implement the 3 methods of `ProgressStorage` in `lib/storage.ts` and change the one `storage` line at its bottom.
* **Native Mac app (Tauri):** the app is a static-friendly Next.js site, so a Tauri shell can wrap it.
* **AI-generated lessons:** lessons are validated JSON with a documented schema, so a generator only needs to emit that format (`scripts/build-content.mjs` is the validator).
* **Leaderboards:** XP per day is already tracked per user in `Progress.xpByDate`.
