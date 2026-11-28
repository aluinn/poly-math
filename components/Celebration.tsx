"use client";

import { useEffect, useMemo, useState } from "react";
import { animate, motion } from "framer-motion";
import type { GoDeeper } from "@/lib/types";
import { useStore } from "@/lib/store";
import { todayXp } from "@/lib/progress";
import { Icon, Ring } from "./ui";

function CountUp({ to }: { to: number }) {
  const [v, setV] = useState(0);
  useEffect(() => {
    const c = animate(0, to, { duration: 1.1, delay: 0.35, ease: "easeOut", onUpdate: (x) => setV(Math.round(x)) });
    return () => c.stop();
  }, [to]);
  return <>{v}</>;
}

/** A burst of confetti: pure animation, no images. */
function Confetti({ colors }: { colors: string[] }) {
  const bits = useMemo(
    () =>
      Array.from({ length: 36 }, (_, i) => ({
        id: i,
        x: (Math.random() - 0.5) * 360,
        y: -(120 + Math.random() * 260),
        r: Math.random() * 540 - 270,
        c: colors[i % colors.length],
        w: 6 + Math.random() * 6,
        d: 1.1 + Math.random() * 0.9,
      })),
    [colors],
  );
  return (
    <div className="pointer-events-none absolute left-1/2 top-40 z-10" aria-hidden>
      {bits.map((b) => (
        <motion.span
          key={b.id}
          className="absolute block rounded-[2px]"
          style={{ width: b.w, height: b.w * 1.6, background: b.c }}
          initial={{ x: 0, y: 0, opacity: 1, rotate: 0 }}
          animate={{ x: b.x, y: [0, b.y, b.y + 420], opacity: [1, 1, 0], rotate: b.r }}
          transition={{ duration: b.d + 0.8, ease: "easeOut", times: [0, 0.4, 1] }}
        />
      ))}
    </div>
  );
}

export interface CelebrationProps {
  heading: string;
  sub?: string;
  xpGained: number;
  correct: number;
  total: number;
  streakExtended: boolean;
  accent: string;
  goDeeper?: GoDeeper;
  doneLabel?: string;
  onDone: () => void;
  onAgain?: () => void;
}

export function Celebration(p: CelebrationProps) {
  const { progress, today, fx } = useStore();
  const goal = progress.settings.dailyGoal;
  const xpToday = todayXp(progress, today);
  const pct = p.total ? Math.round((p.correct / p.total) * 100) : 100;

  useEffect(() => {
    fx("complete");
  }, [fx]);

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-bg" style={{ ["--accent" as string]: p.accent }}>
      <Confetti colors={[p.accent, "#f5b942", "#5fc08a", "#f472b6", "#38bdf8"]} />
      <div className="mx-auto flex min-h-full w-full max-w-lg flex-col px-5 pb-safe pt-safe">
        <div className="flex flex-1 flex-col items-center justify-center py-10 text-center">
          <motion.div
            initial={{ scale: 0, rotate: -30 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: "spring", stiffness: 260, damping: 14 }}
            className="mb-5 grid h-24 w-24 place-items-center rounded-full text-[var(--on-accent)]"
            style={{ background: p.accent, boxShadow: `0 6px 0 color-mix(in oklab, ${p.accent} 60%, black)` }}
          >
            <Icon name="star" fill className="h-12 w-12" />
          </motion.div>
          <motion.h1
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="font-serif text-4xl font-bold"
          >
            {p.heading}
          </motion.h1>
          {p.sub && <p className="mt-2 text-muted">{p.sub}</p>}

          <div className="mt-8 grid w-full grid-cols-3 gap-3">
            <Stat label="XP earned" value={<CountUp to={p.xpGained} />} tone="var(--accent)" />
            <Stat label="Accuracy" value={<>{pct}%</>} tone="var(--good)" />
            <Stat
              label="Streak"
              value={
                <>
                  🔥 {progress.streak.current}
                </>
              }
              tone="#f5b942"
              pulse={p.streakExtended}
            />
          </div>

          <div className="card mt-4 flex w-full items-center gap-4 p-4 text-left">
            <Ring value={xpToday / goal} size={56} stroke={6} color="var(--accent)">
              <span className="text-xs font-extrabold">{Math.min(xpToday, goal)}</span>
            </Ring>
            <div className="flex-1">
              <p className="font-bold">{xpToday >= goal ? "Daily goal reached 🎉" : "Daily goal"}</p>
              <p className="text-sm text-muted">
                {xpToday >= goal ? `${xpToday} XP today` : `${xpToday} of ${goal} XP — ${goal - xpToday} to go`}
              </p>
            </div>
          </div>

          {p.goDeeper && (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
              className="card mt-4 w-full p-4 text-left"
            >
              <p className="mb-1 flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-accent">
                <Icon name="book" className="h-4 w-4" /> Go deeper
              </p>
              <p className="font-serif text-lg font-semibold leading-snug">{p.goDeeper.title}</p>
              {p.goDeeper.note && <p className="mt-1 text-sm text-muted">{p.goDeeper.note}</p>}
              {p.goDeeper.url && (
                <a
                  href={p.goDeeper.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 inline-flex items-center gap-1.5 text-sm font-bold text-accent underline-offset-4 hover:underline"
                >
                  Open <Icon name="external" className="h-4 w-4" />
                </a>
              )}
            </motion.div>
          )}
        </div>

        <div className="space-y-3 pb-5">
          <button type="button" className="btn btn-primary w-full" onClick={p.onDone}>
            {p.doneLabel ?? "Continue"}
          </button>
          {p.onAgain && (
            <button type="button" className="btn btn-ghost w-full" onClick={p.onAgain}>
              Practise again
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function Stat({ label, value, tone, pulse }: { label: string; value: React.ReactNode; tone: string; pulse?: boolean }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={pulse ? { opacity: 1, y: 0, scale: [1, 1.08, 1] } : { opacity: 1, y: 0 }}
      transition={{ delay: 0.3, duration: 0.5 }}
      className="card px-2 py-4"
      style={{ borderColor: tone }}
    >
      <p className="font-serif text-2xl font-bold" style={{ color: tone }}>
        {value}
      </p>
      <p className="mt-0.5 text-[0.7rem] font-bold uppercase tracking-wider text-muted">{label}</p>
    </motion.div>
  );
}
