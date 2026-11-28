"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { LessonRef, SubjectId } from "@/lib/types";
import { pathFor } from "@/lib/content";
import { useStore } from "@/lib/store";
import { Icon } from "./ui";

// Phone layout: how far each node sits left/right of centre, to make a winding path.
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

  // Group lessons by unit (used by the laptop layout and for unit numbers).
  const units: { id: string; items: LessonRef[] }[] = [];
  for (const r of refs) {
    const last = units[units.length - 1];
    if (last && last.id === r.unit.id) last.items.push(r);
    else units.push({ id: r.unit.id, items: [r] });
  }

  const toggle = (id: string) => {
    fx("tap");
    setOpen(open === id ? null : id);
  };

  /** The round button, shared by both layouts. */
  const NodeButton = ({ r, i }: { r: LessonRef; i: number }) => {
    const state = stateOf(r, i);
    const isCurrent = state === "available" && i === currentIndex;
    return (
      <button
        type="button"
        aria-label={`${r.lesson.title} (${state})`}
        onClick={() => toggle(r.lesson.id)}
        className="relative grid h-[76px] w-[76px] place-items-center rounded-full transition-transform duration-75 active:translate-y-[4px]"
        style={{
          background: state === "locked" ? "var(--surface-2)" : "var(--accent)",
          color: state === "locked" ? "var(--muted)" : "var(--on-accent)",
          boxShadow: state === "locked" ? "0 6px 0 var(--line)" : "0 6px 0 color-mix(in oklab, var(--accent) 58%, black)",
        }}
      >
        {isCurrent && (
          <motion.span
            className="absolute inset-0 rounded-full border-4 border-accent"
            animate={{ scale: [1, 1.35], opacity: [0.7, 0] }}
            transition={{ repeat: Infinity, duration: 1.8, ease: "easeOut" }}
          />
        )}
        <Icon name={state === "locked" ? "lock" : state === "completed" ? "check" : "star"} fill={state === "available"} className="h-8 w-8" />
      </button>
    );
  };

  const Stars = ({ r }: { r: LessonRef }) => {
    const best = progress.lessons[r.lesson.id]?.bestScore ?? 0;
    return (
      <div className="mt-2 flex gap-0.5 text-sm" aria-label={`Best score ${Math.round(best * 100)}%`}>
        {[0.5, 0.8, 1].map((t) => (
          <span key={t} className={best >= t - 0.001 ? "text-[#f5b942]" : "text-line"}>
            ★
          </span>
        ))}
      </div>
    );
  };

  const StartBubble = () => (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: [0, -5, 0] }}
      transition={{ y: { repeat: Infinity, duration: 1.6 }, opacity: { duration: 0.3 } }}
      className="absolute -top-8 z-10 rounded-xl border-2 border-accent bg-surface px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-accent"
    >
      Start
    </motion.div>
  );

  /** The little card that appears when you tap a node. */
  const Detail = ({ r, i, className = "" }: { r: LessonRef; i: number; className?: string }) => {
    const state = stateOf(r, i);
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.95, height: 0 }}
        animate={{ opacity: 1, scale: 1, height: "auto" }}
        exit={{ opacity: 0, scale: 0.95, height: 0 }}
        className={`overflow-hidden ${className}`}
      >
        <div className="card p-4 shadow-xl">
          <p className="font-serif text-lg font-bold">{r.lesson.title}</p>
          <p className="mb-3 text-sm text-muted">{r.lesson.blurb}</p>
          {state === "locked" ? (
            <p className="rounded-xl bg-surface2 p-3 text-sm font-semibold text-muted">🔒 Finish the previous lesson to unlock this one.</p>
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
    );
  };

  const UnitBanner = ({ n, r }: { n: number; r: LessonRef }) => (
    <div className="mb-6 mt-2 w-full rounded-2xl bg-accent p-4 text-[var(--on-accent)] first:mt-0">
      <p className="text-xs font-extrabold uppercase tracking-widest opacity-70">Unit {n}</p>
      <p className="font-serif text-xl font-bold leading-tight">{r.unit.title}</p>
      <p className="text-sm opacity-80">{r.unit.description}</p>
    </div>
  );

  return (
    <>
      {/* ───────── Phone: vertical winding path ───────── */}
      <div className="flex flex-col items-center overflow-x-clip pb-10 pt-2 lg:hidden">
        {refs.map((r, i) => {
          const first = i === 0 || refs[i - 1].unit.id !== r.unit.id;
          const unitNo = units.findIndex((u) => u.id === r.unit.id) + 1;
          const offset = WIGGLE[i % WIGGLE.length];
          const isOpen = open === r.lesson.id;
          const isCurrent = stateOf(r, i) === "available" && i === currentIndex;
          return (
            <div key={r.lesson.id} className="flex w-full flex-col items-center">
              {first && <UnitBanner n={unitNo} r={r} />}
              <div className={`relative mb-5 flex w-full flex-col items-center ${isCurrent && !first ? "mt-9" : ""}`} style={{ transform: `translateX(${offset}px)` }}>
                {isCurrent && !isOpen && <StartBubble />}
                <NodeButton r={r} i={i} />
                {stateOf(r, i) === "completed" && <Stars r={r} />}
                <p className="mt-1 max-w-[9.5rem] text-center text-xs font-bold text-muted">{r.lesson.title}</p>
                <AnimatePresence>
                  {isOpen && <Detail r={r} i={i} className="z-20 mt-3 w-72" />}
                </AnimatePresence>
              </div>
            </div>
          );
        })}
      </div>

      {/* ───────── Laptop: each unit is a horizontal row ───────── */}
      <div className="hidden space-y-10 pb-12 lg:block">
        {units.map((u, ui) => {
          const openItem = u.items.find((r) => r.lesson.id === open);
          const doneInUnit = u.items.filter(done).length;
          // how far the coloured part of the connecting line reaches
          const fill = u.items.length > 1 ? Math.min(doneInUnit, u.items.length - 1) / (u.items.length - 1) : 0;
          return (
            <section key={u.id}>
              <UnitBanner n={ui + 1} r={u.items[0]} />
              <div className="relative px-2 pb-2 pt-10">
                {/* the line behind the nodes */}
                <div className="absolute left-[calc(12.5%)] right-[calc(12.5%)] top-[calc(2.5rem+38px)] h-1.5 -translate-y-1/2 rounded-full bg-line">
                  <div className="h-full rounded-full bg-accent transition-all duration-700" style={{ width: `${fill * 100}%` }} />
                </div>
                <div className="relative grid" style={{ gridTemplateColumns: `repeat(${u.items.length}, minmax(0, 1fr))` }}>
                  {u.items.map((r) => {
                    const i = r.index;
                    const isCurrent = stateOf(r, i) === "available" && i === currentIndex;
                    return (
                      <div key={r.lesson.id} className="relative flex flex-col items-center">
                        {isCurrent && open !== r.lesson.id && <StartBubble />}
                        <NodeButton r={r} i={i} />
                        {stateOf(r, i) === "completed" ? <Stars r={r} /> : <div className="mt-2 h-5" />}
                        <p className="mt-1 max-w-[9rem] text-center text-xs font-bold text-muted">{r.lesson.title}</p>
                      </div>
                    );
                  })}
                </div>
              </div>
              <AnimatePresence>
                {openItem && <Detail key={openItem.lesson.id} r={openItem} i={openItem.index} className="mx-auto mt-3 max-w-md" />}
              </AnimatePresence>
            </section>
          );
        })}
      </div>
    </>
  );
}
