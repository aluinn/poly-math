"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { SUBJECTS, getSubject, pathFor, totalLessons } from "@/lib/content";
import type { SubjectId } from "@/lib/types";
import { useStore } from "@/lib/store";
import { getPref, setPref } from "@/lib/prefs";
import { dueReviewIds } from "@/lib/review";
import { StatsBar } from "@/components/StatsBar";
import { PathMap } from "@/components/PathMap";

export default function HomePage() {
  const { progress, today, ready, fx } = useStore();
  const available = SUBJECTS.filter((s) => totalLessons(s.id) > 0);
  const [subjectId, setSubjectId] = useState<SubjectId>(available[0].id);

  // Remember the last subject you were on.
  useEffect(() => {
    const saved = getPref("polymath:subject") as SubjectId | null;
    if (saved && available.some((s) => s.id === saved)) setSubjectId(saved);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const subject = getSubject(subjectId);
  const refs = pathFor(subjectId);
  const doneCount = refs.filter((r) => progress.lessons[r.lesson.id]).length;
  const due = ready ? dueReviewIds(progress, today).length : 0;

  return (
    <div style={{ ["--accent" as string]: subject.color }} className="lg:grid lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-14 lg:pt-8">
     <div>
      <div className="sticky top-[env(safe-area-inset-top)] z-20 -mx-4 bg-bg/95 px-4 backdrop-blur lg:hidden">
        <StatsBar />
        <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-3">
          {SUBJECTS.map((s) => {
            const has = totalLessons(s.id) > 0;
            const active = s.id === subjectId;
            return (
              <button
                key={s.id}
                type="button"
                disabled={!has}
                onClick={() => {
                  fx("tap");
                  setSubjectId(s.id);
                  setPref("polymath:subject", s.id);
                }}
                className="flex flex-none items-center gap-2 rounded-full border-2 px-3.5 py-2 text-sm font-bold transition-colors disabled:opacity-40"
                style={
                  active
                    ? { borderColor: s.color, background: `color-mix(in oklab, ${s.color} 18%, var(--bg))`, color: s.color }
                    : { borderColor: "var(--line)", color: "var(--muted)" }
                }
              >
                <span>{s.icon}</span>
                {s.name}
              </button>
            );
          })}
        </div>
      </div>

      <section className="mt-4 mb-6">
        <h1 className="font-serif text-3xl font-bold leading-tight lg:text-5xl">{subject.name}</h1>
        <p className="text-muted">{subject.tagline}</p>
        <p className="mt-2 text-sm font-bold text-accent">
          {doneCount} of {refs.length} lessons complete
        </p>
      </section>

      {due > 0 && (
        <Link
          href="/review"
          className="card mb-6 flex items-center gap-4 border-[#f5b942] p-4 transition-transform active:scale-[0.98] lg:hidden"
        >
          <span className="grid h-12 w-12 flex-none place-items-center rounded-2xl bg-[#f5b942]/15 text-2xl">🔁</span>
          <span className="flex-1">
            <span className="block font-bold">Daily Review</span>
            <span className="block text-sm text-muted">
              {due} {due === 1 ? "question is" : "questions are"} ready to revisit
            </span>
          </span>
          <span className="text-sm font-extrabold uppercase tracking-wider text-[#f5b942]">Go</span>
        </Link>
      )}

      <PathMap subject={subjectId} />
     </div>

      {/* Laptop-only side panel */}
      <aside className="hidden lg:block">
        <div className="sticky top-8 space-y-5">
          <StatsBar />
          {due > 0 && (
            <Link href="/review" className="card flex items-center gap-4 border-[#f5b942] p-4 transition-transform hover:-translate-y-0.5">
              <span className="grid h-12 w-12 flex-none place-items-center rounded-2xl bg-[#f5b942]/15 text-2xl">🔁</span>
              <span className="flex-1">
                <span className="block font-bold">Daily Review</span>
                <span className="block text-sm text-muted">{due} ready to revisit</span>
              </span>
              <span className="text-sm font-extrabold uppercase tracking-wider text-[#f5b942]">Go</span>
            </Link>
          )}
          <div className="card p-3">
            <p className="px-2 pb-2 pt-1 text-xs font-bold uppercase tracking-widest text-muted">Subjects</p>
            {SUBJECTS.map((s) => {
              const total = totalLessons(s.id);
              const done = pathFor(s.id).filter((r) => progress.lessons[r.lesson.id]).length;
              const active = s.id === subjectId;
              return (
                <button
                  key={s.id}
                  type="button"
                  disabled={!total}
                  onClick={() => {
                    fx("tap");
                    setSubjectId(s.id);
                    setPref("polymath:subject", s.id);
                  }}
                  className="block w-full rounded-xl p-2.5 text-left transition-colors hover:bg-surface2 disabled:opacity-40"
                  style={active ? { background: `color-mix(in oklab, ${s.color} 14%, var(--surface))` } : undefined}
                >
                  <span className="flex items-center justify-between text-sm font-bold" style={{ color: active ? s.color : undefined }}>
                    <span className="flex items-center gap-2.5"><span className="w-5 text-center">{s.icon}</span>{s.name}</span>
                    <span className="text-xs text-muted">{done}/{total}</span>
                  </span>
                  <span className="mt-1.5 block h-1.5 overflow-hidden rounded-full bg-surface2">
                    <span className="block h-full rounded-full" style={{ width: `${total ? (done / total) * 100 : 0}%`, background: s.color }} />
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </aside>
    </div>
  );
}
