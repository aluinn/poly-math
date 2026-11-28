"use client";

import { useRouter } from "next/navigation";
import { useCallback, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { getLessonRef, questionId } from "@/lib/content";
import { useStore } from "@/lib/store";
import { QuizRunner } from "./QuizRunner";
import { Celebration } from "./Celebration";
import { Icon } from "./ui";

type Phase = "intro" | "quiz" | "done";

export function LessonPlayer({ lessonId }: { lessonId: string }) {
  const router = useRouter();
  const { ready, completeLesson, fx } = useStore();
  const ref = getLessonRef(lessonId);
  const [phase, setPhase] = useState<Phase>("intro");
  const [runKey, setRunKey] = useState(0);
  const [summary, setSummary] = useState<{ xp: number; correct: number; total: number; extended: boolean } | null>(null);

  const items = useMemo(
    () => ref?.lesson.questions.map((q, i) => ({ id: questionId(lessonId, i), q })) ?? [],
    [ref, lessonId],
  );

  const finish = useCallback(
    (results: { id: string; correct: boolean }[]) => {
      if (!ref) return;
      const res = completeLesson(lessonId, ref.subject.id, {
        results: results.map((r) => r.correct),
        questionIds: results.map((r) => r.id),
      });
      setSummary({
        xp: res.xpGained,
        correct: results.filter((r) => r.correct).length,
        total: results.length,
        extended: res.streakExtended,
      });
      setPhase("done");
    },
    [ref, completeLesson, lessonId],
  );

  if (!ref) {
    return (
      <main className="grid min-h-dvh place-items-center p-8 text-center">
        <div>
          <p className="font-serif text-2xl">That lesson doesn’t exist.</p>
          <button className="btn btn-primary mt-6" onClick={() => router.push("/")}>
            Back home
          </button>
        </div>
      </main>
    );
  }

  const accent = ref.subject.color;
  if (!ready) return <div className="min-h-dvh bg-bg" />;

  if (phase === "done" && summary) {
    return (
      <Celebration
        heading="Lesson complete!"
        sub={ref.lesson.title}
        xpGained={summary.xp}
        correct={summary.correct}
        total={summary.total}
        streakExtended={summary.extended}
        accent={accent}
        goDeeper={ref.lesson.goDeeper}
        doneLabel="Back to path"
        onDone={() => router.push("/")}
        onAgain={() => {
          setRunKey((k) => k + 1);
          setPhase("intro");
        }}
      />
    );
  }

  if (phase === "intro") {
    return (
      <div className="fixed inset-0 overflow-y-auto bg-bg" style={{ ["--accent" as string]: accent }}>
        <div className="mx-auto flex min-h-full w-full max-w-lg flex-col px-5 pb-safe pt-safe">
          <div className="py-4">
            <button
              type="button"
              onClick={() => router.push("/")}
              className="grid h-10 w-10 place-items-center rounded-xl text-muted hover:bg-surface hover:text-text"
              aria-label="Back"
            >
              <Icon name="close" />
            </button>
          </div>
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-1 flex-col justify-center pb-8"
          >
            <p className="text-xs font-bold uppercase tracking-widest text-accent">
              {ref.subject.icon} {ref.subject.name} · {ref.unit.title}
            </p>
            <h1 className="mt-3 font-serif text-4xl font-bold leading-tight">{ref.lesson.title}</h1>
            <p className="mt-2 text-lg text-muted">{ref.lesson.blurb}</p>
            {ref.lesson.intro && (
              <p className="mt-6 border-l-4 border-accent pl-4 font-serif text-lg leading-relaxed">{ref.lesson.intro}</p>
            )}
            <p className="mt-6 text-sm text-muted">
              {ref.lesson.questions.length} questions · about {Math.max(3, Math.round(ref.lesson.questions.length * 0.6))} minutes
            </p>
          </motion.div>
          <div className="pb-5">
            <button
              type="button"
              className="btn btn-primary w-full"
              onClick={() => {
                fx("tap");
                setPhase("quiz");
              }}
            >
              Start
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <QuizRunner
      key={runKey}
      items={items}
      accent={accent}
      retryMissed
      onFinish={finish}
      onExit={() => router.push("/")}
    />
  );
}
