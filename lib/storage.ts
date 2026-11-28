import type { Progress } from "./types";
import { defaultProgress } from "./progress";

/**
 * The ONLY place that knows where progress is saved.
 *
 * Today: the browser's localStorage (stays on this device).
 * Later: write a `SupabaseStorage` class with the same three methods and change
 * the one line at the bottom of this file. No screen needs to change.
 */
export interface ProgressStorage {
  load(): Promise<Progress | null>;
  save(progress: Progress): Promise<void>;
  clear(): Promise<void>;
}

const KEY = "polymath:progress:v1";

export class LocalStorageProgress implements ProgressStorage {
  async load(): Promise<Progress | null> {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return null;
      return normalise(JSON.parse(raw));
    } catch {
      return null;
    }
  }
  async save(progress: Progress): Promise<void> {
    try {
      localStorage.setItem(KEY, JSON.stringify(progress));
    } catch {
      /* storage full or blocked (private mode) — fail quietly */
    }
  }
  async clear(): Promise<void> {
    try {
      localStorage.removeItem(KEY);
    } catch {
      /* ignore */
    }
  }
}

/** Fill in any missing fields so older saved data keeps working after updates. */
export function normalise(raw: unknown): Progress {
  const base = defaultProgress();
  if (!raw || typeof raw !== "object") return base;
  const r = raw as Partial<Progress>;
  return {
    ...base,
    ...r,
    version: 1,
    streak: { ...base.streak, ...(r.streak ?? {}) },
    settings: { ...base.settings, ...(r.settings ?? {}) },
    xpBySubject: r.xpBySubject ?? {},
    xpByDate: r.xpByDate ?? {},
    lessons: r.lessons ?? {},
    review: r.review ?? {},
    freezeLog: r.freezeLog ?? [],
  };
}

/** Validate a backup file the learner is importing. Throws a friendly error. */
export function parseBackup(text: string): Progress {
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    throw new Error("That file isn't valid JSON.");
  }
  const d = data as { app?: string; progress?: unknown };
  const p = (d && d.app === "polymath" ? d.progress : data) as Partial<Progress>;
  if (!p || typeof p !== "object" || typeof p.xp !== "number" || !p.lessons) {
    throw new Error("That doesn't look like a Polymath backup.");
  }
  return normalise(p);
}

export function makeBackup(progress: Progress): string {
  return JSON.stringify(
    { app: "polymath", exportedAt: new Date().toISOString(), progress },
    null,
    2,
  );
}

// 👇 The one line to change when you add Supabase.
export const storage: ProgressStorage = new LocalStorageProgress();
