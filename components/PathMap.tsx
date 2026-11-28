"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { LessonRef, SubjectId } from "@/lib/types";
import { pathFor } from "@/lib/content";
import { useStore } from "@/lib/store";
import { Icon } from "./ui";

// How far each node sits left/right of centre, to make a winding path.
const WIGGLE = [0, 44, 66, 44, 0, -44, -66, -44];

type NodeState = "locked" | "available" | "completed";

export function PathMap({ subject }: { subject: SubjectId }) {
  const router = useRouter();
  const { progress, fx } = useStore();
  const refs = pathFor(subject);
  const [open, setOpen] = useState<string | null>(null);

  const done = (r: LessonRef) => !!progress.lessons[r.lesson.id];
  const stateOf = (r: LessonRef, i: number): NodeState => {
    if (done(r)) return "completed";
    if (i === 0 || done(refs[i - 1])) return "available";
    return "locked";
  };
  const currentIndex = refs.findIndex((r, i) => stateOf(r, i) === "available" && !done(r));

  const nodes: React.ReactNode[] = [];
  refs.forEach((r, i) => {
    const first = i === 0 || refs[i - 1].unit.id !== r.unit.id;
    if (first) {
      nodes.push(
        <div key={`u-${r.unit.id}`} className="mb-6 mt-2 w-full rounded-2xl bg-accent p-4 text-[var(--on-accent)] first:mt-0">
          <p className="text-xs font-extrabold uppercase tracking-widest opacity-70">
            Unit {refs.filter((x, j) => j <= i && (j === 0 || refs[j - 1].unit.id !== x.unit.id)).length}
          </p>
          <p className="font-serif text-xl font-bold leading-tight">{r.unit.title}</p>
          <p className="text-sm opacity-80">{r.unit.description}</p>
        </div>,
      );
    }
    const state = stateOf(r, i);
    const offset = WIGGLE[i % WIGGLE.length];
    const isOpen = open === r.lesson.id;
    const best = progress.lessons[r.lesson.id]?.bestScore ?? 0;

    nodes.push(
      <div key={r.lesson.id} className="relative mb-5 flex w-full flex-col items-center" style={{ transform: `translateX(${offset}px)` }}>
        {state === "available" && i === currentIndex && !isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: [0, -5, 0] }}
            transition={{ y: { repeat: Infinity, duration: 1.6 }, opacity: { duration: 0.3 } }}
            className="absolute -top-8 z-10 rounded-xl border-2 border-accent bg-surface px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-accent"
          >
            Start
          </motion.div>
        )}
        <button
          type="button"
          aria-label={`${r.lesson.title} (${state})`}
          onClick={() => {
            fx("tap");
            setOpen(isOpen ? null : r.lesson.id);
          }}
          className="relative grid h-[76px] w-[76px] place-items-center rounded-full transition-transform duration-75 active:translate-y-[4px]"
          style={{
            background: state === "locked" ? "var(--surface-2)" : "var(--accent)",
            color: state === "locked" ? "var(--muted)" : "var(--on-accent)",
            boxShadow:
              state === "locked"
                ? "0 6px 0 var(--line)"
                : "0 6px 0 color-mix(in oklab, var(--accent) 58%, black)",
          }}
        >
          {state === "available" && i === currentIndex && (
            <motion.span
              className="absolute inset-0 rounded-full border-4 border-accent"
              animate={{ scale: [1, 1.35], opacity: [0.7, 0] }}
              transition={{ repeat: Infinity, duration: 1.8, ease: "easeOut" }}
            />
          )}
          <Icon
            name={state === "locked" ? "lock" : state === "completed" ? "check" : "star"}
            fill={state === "available"}
            className="h-8 w-8"
          />
        </button>
        {state === "completed" && (
          <div className="mt-2 flex gap-0.5 text-sm" aria-label={`Best score ${Math.round(best * 100)}%`}>
            {[0.5, 0.8, 1].map((t) => (
              <span key={t} className={best >= t - 0.001 ? "text-[#f5b942]" : "text-line"}>
                ★
              </span>
            ))}
          </div>
        )}
        <p className="mt-1 max-w-[9.5rem] text-center text-xs font-bold text-muted">{r.lesson.title}</p>

        <AnimatePresence>
          {isOpen && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95, height: 0 }}
              animate={{ opacity: 1, scale: 1, height: "auto" }}
              exit={{ opacity: 0, scale: 0.95, height: 0 }}
              className="z-20 mt-3 w-72 overflow-hidden"
              // keep the popover centred on screen even though the node is offset
              style={{ transform: `translateX(${-offset}px)` }}
            >
              <div className="card p-4 shadow-xl">
                <p className="font-serif text-lg font-bold">{r.lesson.title}</p>
                <p className="mb-3 text-sm text-muted">{r.lesson.blurb}</p>
                {state === "locked" ? (
                  <p className="rounded-xl bg-surface2 p-3 text-sm font-semibold text-muted">
                    🔒 Finish the previous lesson to unlock this one.
                  </p>
                ) : (
                  <button
                    type="button"
                    className="btn btn-primary w-full"
                    onClick={() => {
                      fx("tap");
                      router.push(`/lesson/${r.lesson.id}`);
                    }}
                  >
                    {state === "completed" ? "Practise again" : "Start lesson"}
                  </button>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>,
    );
  });

  return <div className="flex flex-col items-center overflow-x-clip pb-10 pt-2">{nodes}</div>;
}
