"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { Question } from "@/lib/types";
import { correctAnswerText, grade, type Answer } from "@/lib/grade";
import { useStore } from "@/lib/store";
import { Icon, ProgressBar } from "./ui";
import { Choice, TrueFalseQ } from "./questions/ChoiceQuestion";
import { MatchQuestion } from "./questions/MatchQuestion";
import { OrderQuestion } from "./questions/OrderQuestion";
import { FillQuestion, NumericQuestion } from "./questions/FillQuestion";

export interface QuizItem {
  id: string; // stable id, like "phil-cave#2"
  q: Question;
  label?: string; // small caption above the question (used in reviews)
}

const HEADINGS: Record<Question["type"], string> = {
  mcq: "Choose the best answer",
  tf: "True or false?",
  match: "Match the pairs",
  order: "Put these in order",
  fill: "Fill in the blank",
  fallacy: "Spot the fallacy",
  numeric: "Work it out",
};

interface Props {
  items: QuizItem[];
  accent: string;
  /** Re-ask questions you got wrong, once, at the end (lessons do; reviews don't). */
  retryMissed: boolean;
  onFinish: (results: { id: string; correct: boolean }[]) => void;
  onExit: () => void;
}

export function QuizRunner({ items, accent, retryMissed, onFinish, onExit }: Props) {
  const { fx } = useStore();
  const [queue, setQueue] = useState(() => items.map((_, i) => ({ i, retry: false })));
  const [pos, setPos] = useState(0);
  const [answer, setAnswer] = useState<Answer | null>(null);
  const [checked, setChecked] = useState(false);
  const [correct, setCorrect] = useState(false);
  const firstTry = useRef<Record<string, boolean>>({});
  const bodyRef = useRef<HTMLDivElement>(null);

  const cur = queue[pos];
  const item = items[cur.i];
  const q = item.q;
  const qKey = `${item.id}:${pos}`;

  const onAnswer = useCallback((a: Answer | null) => setAnswer(a), []);

  const check = useCallback(() => {
    if (answer === null || checked) return;
    const ok = grade(q, answer);
    setCorrect(ok);
    setChecked(true);
    fx(ok ? "correct" : "wrong");
    if (!cur.retry) firstTry.current[item.id] = ok;
    if (!ok && retryMissed && !cur.retry) setQueue((qu) => [...qu, { i: cur.i, retry: true }]);
  }, [answer, checked, q, cur, item.id, retryMissed, fx]);

  const next = useCallback(() => {
    if (!checked) return;
    if (pos + 1 >= queue.length) {
      onFinish(items.map((it) => ({ id: it.id, correct: firstTry.current[it.id] ?? false })));
      return;
    }
    setPos((p) => p + 1);
    setAnswer(null);
    setChecked(false);
    bodyRef.current?.scrollTo({ top: 0 });
  }, [checked, pos, queue.length, items, onFinish]);

  // Press Enter to Check / Continue (handy on Mac).
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Enter") return;
      if (checked) {
        e.preventDefault();
        next();
      } else if (answer !== null) {
        e.preventDefault();
        check();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [checked, answer, check, next]);

  const common = { qKey, checked, answer, onAnswer };
  const showPrompt = q.type !== "fill";
  const matchMistakes =
    q.type === "match" && typeof answer === "object" && answer && !Array.isArray(answer) ? answer.mistakes : 0;

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-bg" style={{ ["--accent" as string]: accent }}>
      {/* Top bar */}
      <div className="pt-safe">
        <div className="mx-auto flex w-full max-w-2xl items-center gap-4 px-4 py-4">
          <button
            type="button"
            onClick={onExit}
            className="grid h-10 w-10 flex-none place-items-center rounded-xl text-muted hover:bg-surface hover:text-text"
            aria-label="Leave lesson"
          >
            <Icon name="close" />
          </button>
          <ProgressBar value={pos / queue.length} color={accent} />
        </div>
      </div>

      {/* Question */}
      <div ref={bodyRef} className="flex-1 overflow-y-auto">
        <div className="mx-auto w-full max-w-2xl px-5 pb-48 pt-2">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={qKey}
              initial={{ opacity: 0, x: 40 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -40 }}
              transition={{ duration: 0.22 }}
            >
              <div className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-accent">
                {HEADINGS[q.type]}
                {cur.retry && (
                  <span className="rounded-full bg-surface2 px-2 py-0.5 text-[0.65rem] text-muted">Second try</span>
                )}
              </div>
              {item.label && <p className="mb-2 text-sm text-muted">{item.label}</p>}
              {showPrompt && (
                <h1 className="mb-6 font-serif text-[1.65rem] font-semibold leading-snug">{q.prompt}</h1>
              )}
              {(q.type === "mcq" || q.type === "fallacy") && <Choice q={q} {...common} />}
              {q.type === "tf" && <TrueFalseQ q={q} {...common} />}
              {q.type === "match" && <MatchQuestion q={q} {...common} />}
              {q.type === "order" && <OrderQuestion q={q} {...common} />}
              {q.type === "fill" && <FillQuestion q={q} {...common} />}
              {q.type === "numeric" && <NumericQuestion q={q} {...common} />}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* Bottom action / feedback bar */}
      <AnimatePresence initial={false} mode="wait">
        {!checked ? (
          <motion.div
            key="check"
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="border-t-2 border-line bg-bg pb-safe"
          >
            <div className="mx-auto max-w-2xl p-4">
              <button type="button" className="btn btn-primary w-full" disabled={answer === null} onClick={check}>
                Check
              </button>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="feedback"
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            transition={{ type: "spring", stiffness: 320, damping: 30 }}
            className="pb-safe"
            style={{
              background: `color-mix(in oklab, var(${correct ? "--good" : "--bad"}) 14%, var(--bg))`,
              borderTop: `2px solid var(${correct ? "--good" : "--bad"})`,
            }}
            role="status"
            aria-live="polite"
          >
            <div className="mx-auto max-w-2xl space-y-3 p-4">
              <div className="flex items-center gap-3" style={{ color: `var(${correct ? "--good" : "--bad"})` }}>
                <motion.span
                  initial={{ scale: 0.4, rotate: -20 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ type: "spring", stiffness: 400, damping: 14 }}
                  className="grid h-9 w-9 place-items-center rounded-full"
                  style={{ background: `var(${correct ? "--good" : "--bad"})`, color: "var(--bg)" }}
                >
                  <Icon name={correct ? "check" : "close"} className="h-5 w-5" />
                </motion.span>
                <span className="font-serif text-2xl font-bold">
                  {correct ? "Correct!" : q.type === "match" && matchMistakes > 0 ? "Matched — with a few slips" : "Not quite"}
                </span>
              </div>
              {!correct && q.type !== "match" && (
                <p className="text-sm font-semibold">
                  <span className="text-muted">Answer: </span>
                  {correctAnswerText(q)}
                </p>
              )}
              <p className="text-[0.95rem] leading-relaxed text-text/90">{q.explanation}</p>
              <button type="button" className={`btn w-full ${correct ? "btn-good" : "btn-bad"}`} onClick={next}>
                Continue
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
