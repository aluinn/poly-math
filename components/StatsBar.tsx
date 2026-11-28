"use client";

import { useStore } from "@/lib/store";
import { liveStreak, todayXp } from "@/lib/progress";
import { Ring } from "./ui";

/** The row at the top of Home: streak, freezes, total XP and today's goal ring. */
export function StatsBar() {
  const { progress, today, ready } = useStore();
  const streak = ready ? liveStreak(progress, today) : 0;
  const xpToday = ready ? todayXp(progress, today) : 0;
  const goal = progress.settings.dailyGoal;
  const activeToday = progress.streak.lastActive === today;

  return (
    <div className="flex items-center justify-between gap-2 py-3">
      <div className="flex items-center gap-4 text-sm font-extrabold">
        <span className="flex items-center gap-1.5" title="Day streak" style={{ color: activeToday ? "#f5b942" : "var(--muted)" }}>
          <span className={`text-xl ${activeToday ? "" : "grayscale"}`}>🔥</span>
          {streak}
        </span>
        <span className="flex items-center gap-1.5 text-[#38bdf8]" title="Streak freezes">
          <span className="text-lg">🧊</span>
          {progress.freezes}
        </span>
        <span className="flex items-center gap-1.5 text-accent" title="Total XP">
          <span className="text-lg">⚡</span>
          {progress.xp}
        </span>
      </div>
      <div className="flex items-center gap-2" title="Daily goal">
        <span className="text-xs font-bold uppercase tracking-wider text-muted">Today</span>
        <Ring value={xpToday / goal} size={40} stroke={5} color="var(--accent)">
          <span className="text-[0.65rem] font-extrabold">{xpToday >= goal ? "✓" : xpToday}</span>
        </Ring>
      </div>
    </div>
  );
}
