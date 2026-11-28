"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import type { Progress, Settings, SubjectId } from "./types";
import { storage, makeBackup, parseBackup } from "./storage";
import {
  applyLessonResult,
  applyReviewResult,
  defaultProgress,
  reconcileStreak,
  type LessonOutcome,
} from "./progress";
import { toDateKey } from "./dates";
import { feedback } from "./feedback";
import { EMBED } from "./embed";

interface Store {
  /** false until saved progress has been read from the device */
  ready: boolean;
  progress: Progress;
  today: string;
  completeLesson: (
    lessonId: string,
    subject: SubjectId,
    outcome: LessonOutcome,
  ) => { xpGained: number; firstTime: boolean; streakExtended: boolean };
  completeReview: (results: { id: string; correct: boolean }[]) => { xpGained: number; streakExtended: boolean };
  updateSettings: (patch: Partial<Settings>) => void;
  resetProgress: () => Promise<void>;
  exportBackup: () => string;
  importBackup: (text: string) => void; // throws a friendly Error
  /** play a sound / buzz using the current settings */
  fx: (kind: "tap" | "correct" | "wrong" | "complete") => void;
}

const Ctx = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [progress, setProgress] = useState<Progress>(defaultProgress);
  const [ready, setReady] = useState(false);
  const [today, setToday] = useState(() => toDateKey());
  const ref = useRef(progress);
  ref.current = progress;

  // Load saved progress once, when the app opens.
  useEffect(() => {
    let alive = true;
    (async () => {
      const saved = (await storage.load()) ?? defaultProgress();
      const t = toDateKey();
      const reconciled = reconcileStreak(saved, t);
      if (!alive) return;
      setToday(t);
      setProgress(reconciled);
      setReady(true);
      if (reconciled !== saved) void storage.save(reconciled);
    })();
    return () => {
      alive = false;
    };
  }, []);

  // Keep the page's colour theme in sync.
  useEffect(() => {
    // The embedded (artifact) build keeps its theme on <body> so it never fights the host page's own theme.
    if (EMBED) document.body.dataset.pmTheme = progress.settings.theme;
    else document.documentElement.dataset.theme = progress.settings.theme;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", progress.settings.theme === "dark" ? "#111214" : "#faf7f0");
    try {
      localStorage.setItem("polymath:theme", progress.settings.theme);
    } catch {}
  }, [progress.settings.theme]);

  // If the app stays open past midnight, roll the day over when it regains focus.
  useEffect(() => {
    const onVis = () => {
      if (document.visibilityState !== "visible") return;
      const t = toDateKey();
      setToday((old) => {
        if (old !== t) {
          const r = reconcileStreak(ref.current, t);
          setProgress(r);
          void storage.save(r);
        }
        return t;
      });
    };
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  const commit = useCallback((next: Progress) => {
    ref.current = next;
    setProgress(next);
    void storage.save(next);
  }, []);

  const value = useMemo<Store>(
    () => ({
      ready,
      progress,
      today,
      completeLesson(lessonId, subject, outcome) {
        const before = ref.current;
        const t = toDateKey();
        const res = applyLessonResult(before, lessonId, subject, outcome, t);
        commit(res.progress);
        return {
          xpGained: res.xpGained,
          firstTime: res.firstTime,
          streakExtended: before.streak.lastActive !== t,
        };
      },
      completeReview(results) {
        const before = ref.current;
        const t = toDateKey();
        const res = applyReviewResult(before, results, t);
        commit(res.progress);
        return { xpGained: res.xpGained, streakExtended: before.streak.lastActive !== t };
      },
      updateSettings(patch) {
        commit({ ...ref.current, settings: { ...ref.current.settings, ...patch } });
      },
      async resetProgress() {
        const fresh = defaultProgress();
        fresh.settings = ref.current.settings; // keep your preferences
        await storage.clear();
        commit(fresh);
      },
      exportBackup: () => makeBackup(ref.current),
      importBackup(text) {
        commit(reconcileStreak(parseBackup(text), toDateKey()));
      },
      fx(kind) {
        feedback(kind, ref.current.settings);
      },
    }),
    [ready, progress, today, commit],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore(): Store {
  const s = useContext(Ctx);
  if (!s) throw new Error("useStore must be used inside <StoreProvider>");
  return s;
}
