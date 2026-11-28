"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { getQuestionById } from "@/lib/content";
import { useStore } from "@/lib/store";
import { dueReviewIds, nextDueDate, REVIEW_SESSION_SIZE } from "@/lib/review";
import { diffDays } from "@/lib/dates";
import { isLearned } from "@/lib/srs";
import { QuizRunner, type QuizItem } from "@/components/QuizRunner";
import { Celebration } from "@/components/Celebration";

const AMBER = "#f5b942";

type Phase = "loading" | "idle" | "quiz" | "done";

export default function ReviewPage() {
  const { ready, progress, today, completeReview } = useStore();
  const [phase, setPhase] = useState<Phase>("loading");
  const [items, setItems] = useState<QuizItem[]>([]);
  const [summary, setSummary] = useState<{ xp: number; correct: number; total: number; extended: boolean } | null>(null);

  useEffect(() => {
    if (ready && phase === "loading") setPhase("idle");
  }, [ready, phase]);

  const due = ready ? dueReviewIds(progress, today) : [];
  const queued = Object.keys(progress.review).length;
  const learned = Object.values(progress.review).filter(isLearned).length;
  const next = nextDueDate(progress);

  function start() {
    const picked: QuizItem[] = [];
    for (const id of due.slice(0, REVIEW_SESSION_SIZE)) {
      const hit = getQuestionById(id);
      if (hit) picked.push({ id, q: hit.question, label: `${hit.ref.subject.icon} ${hit.ref.subject.name} · ${hit.ref.lesson.title}` });
    }
    setItems(picked);
    setPhase("quiz");
  }

  if (phase === "quiz" && items.length) {
    return (
      <QuizRunner
        items={items}
        accent={AMBER}
        retryMissed={false}
        onExit={() => setPhase("idle")}
        onFinish={(results) => {
          const res = completeReview(results);
          setSummary({
            xp: res.xpGained,
            correct: results.filter((r) => r.correct).length,
            total: results.length,
            extended: res.streakExtended,
          });
          setPhase("done");
        }}
      />
    );
  }

  if (phase === "done" && summary) {
    return (
      <Celebration
        heading="Review complete!"
        sub="Every answer reschedules the next review."
        xpGained={summary.xp}
        correct={summary.correct}
        total={summary.total}
        streakExtended={summary.extended}
        accent={AMBER}
        doneLabel="Done"
        onDone={() => setPhase("idle")}
      />
    );
  }

  return (
    <div className="mx-auto max-w-xl" style={{ ["--accent" as string]: AMBER }}>
      <header className="pb-6 pt-6 lg:pt-10">
        <h1 className="font-serif text-3xl font-bold">Daily Review</h1>
        <p className="text-muted">Questions you missed come back on a schedule, spaced further apart each time you get them right.</p>
      </header>

      {!ready ? null : due.length > 0 ? (
        <div className="card p-6 text-center">
          <p className="font-serif text-5xl font-bold text-accent">{due.length}</p>
          <p className="mt-1 text-muted">{due.length === 1 ? "question is" : "questions are"} due today</p>
          <button type="button" className="btn btn-primary mt-6 w-full" onClick={start}>
            Start review{due.length > REVIEW_SESSION_SIZE ? ` (${REVIEW_SESSION_SIZE} at a time)` : ""}
          </button>
        </div>
      ) : (
        <div className="card p-8 text-center">
          <p className="text-5xl">{queued === 0 ? "🌱" : "🎉"}</p>
          <p className="mt-3 font-serif text-2xl font-bold">{queued === 0 ? "Nothing to review yet" : "You’re all caught up"}</p>
          <p className="mt-2 text-muted">
            {queued === 0
              ? "When you get a question wrong in a lesson, it lands here to be practised later."
              : next && diffDays(today, next) > 0
                ? `Next review ${diffDays(today, next) === 1 ? "tomorrow" : `in ${diffDays(today, next)} days`}.`
                : "Check back tomorrow."}
          </p>
          <Link href="/" className="btn btn-ghost mt-6 w-full">
            Back to lessons
          </Link>
        </div>
      )}

      <div className="mt-6 grid grid-cols-2 gap-3">
        <div className="card p-4">
          <p className="font-serif text-2xl font-bold">{queued}</p>
          <p className="text-xs font-bold uppercase tracking-wider text-muted">In your queue</p>
        </div>
        <div className="card p-4">
          <p className="font-serif text-2xl font-bold text-good">{learned}</p>
          <p className="text-xs font-bold uppercase tracking-wider text-muted">Learned (4 right in a row)</p>
        </div>
      </div>
    </div>
  );
}
