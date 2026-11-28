"use client";

import type { Progress } from "@/lib/types";
import { addDays, parseDateKey } from "@/lib/dates";

const WEEKS = 6;

/** The last six weeks as a grid. Darker = more XP that day. 🧊 = a streak freeze saved you. */
export function StreakCalendar({ progress, today }: { progress: Progress; today: string }) {
  // Find the Monday of the current week, then go back WEEKS-1 weeks.
  const dow = (parseDateKey(today).getDay() + 6) % 7; // Mon = 0
  const start = addDays(today, -dow - 7 * (WEEKS - 1));
  const days = Array.from({ length: WEEKS * 7 }, (_, i) => addDays(start, i));
  const goal = progress.settings.dailyGoal;

  return (
    <div>
      <div className="mb-2 grid grid-cols-7 gap-1.5 text-center text-[0.65rem] font-bold uppercase tracking-wider text-muted">
        {["M", "T", "W", "T", "F", "S", "S"].map((d, i) => (
          <span key={i}>{d}</span>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-1.5">
        {days.map((d) => {
          const future = d > today;
          const xp = progress.xpByDate[d] ?? 0;
          const froze = progress.freezeLog.includes(d);
          const level = xp === 0 ? 0 : xp >= goal ? 3 : xp >= goal / 2 ? 2 : 1;
          const bg = ["var(--surface-2)", "#f5b94245", "#f5b942a0", "#f5b942"][level];
          return (
            <div
              key={d}
              title={`${d}: ${xp} XP${froze ? " (streak freeze used)" : ""}`}
              className="relative grid aspect-square place-items-center rounded-lg text-[0.7rem] font-bold"
              style={{
                background: froze ? "#38bdf833" : bg,
                color: level >= 2 ? "#14110d" : "var(--muted)",
                opacity: future ? 0.25 : 1,
                outline: d === today ? "2px solid var(--text)" : undefined,
                outlineOffset: 1,
              }}
            >
              {froze ? "🧊" : parseDateKey(d).getDate()}
            </div>
          );
        })}
      </div>
      <p className="mt-3 text-xs text-muted">Darker squares = more XP. Full colour means you hit your {goal} XP goal.</p>
    </div>
  );
}
