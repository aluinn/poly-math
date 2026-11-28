"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import type { FillBlank, NumericAnswer } from "@/lib/types";
import { grade } from "@/lib/grade";
import { seededShuffle } from "@/lib/shuffle";
import { useStore } from "@/lib/store";
import type { QProps } from "./types";

/** Fill in the blank: tap a word from the bank, or type if there's no bank. */
export function FillQuestion({ q, qKey, checked, answer, onAnswer }: QProps<FillBlank>) {
  const { fx } = useStore();
  const [before, after] = q.prompt.split("___");
  const bank = useMemo(() => (q.bank ? seededShuffle(q.bank, qKey) : null), [q, qKey]);
  const [text, setText] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const chosen = typeof answer === "string" ? answer : "";
  const ok = checked ? grade(q, chosen) : null;

  useEffect(() => {
    if (!bank) inputRef.current?.focus();
  }, [bank]);

  const blankStyle =
    ok === null
      ? "border-accent text-text"
      : ok
        ? "border-good bg-good/15 text-good"
        : "border-bad bg-bad/15 text-bad";

  return (
    <div>
      <p className="font-serif text-2xl leading-snug">
        {before}
        {bank ? (
          <span
            className={`mx-1 inline-block min-w-[6.5rem] rounded-xl border-2 border-dashed px-3 py-0.5 text-center align-baseline font-sans text-xl font-bold ${blankStyle}`}
          >
            {chosen || " "}
          </span>
        ) : (
          <input
            ref={inputRef}
            value={text}
            disabled={checked}
            autoCapitalize="off"
            autoCorrect="off"
            spellCheck={false}
            onChange={(e) => {
              setText(e.target.value);
              onAnswer(e.target.value.trim() ? e.target.value : null);
            }}
            className={`mx-1 w-44 rounded-xl border-2 border-dashed bg-transparent px-3 py-0.5 text-center font-sans text-xl font-bold outline-none ${blankStyle}`}
            aria-label="Your answer"
          />
        )}
        {after}
      </p>

      {bank && (
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          {bank.map((w) => (
            <motion.button
              key={w}
              type="button"
              className="tile !w-auto !min-h-[3rem] px-5 py-2 text-lg"
              data-state={chosen === w ? "selected" : undefined}
              disabled={checked}
              whileTap={{ scale: 0.95 }}
              onClick={() => {
                fx("tap");
                onAnswer(chosen === w ? null : w);
              }}
            >
              {w}
            </motion.button>
          ))}
        </div>
      )}
    </div>
  );
}

/** Short numeric answer (maths). */
export function NumericQuestion({ q, checked, answer, onAnswer }: QProps<NumericAnswer>) {
  const [text, setText] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const ok = checked ? grade(q, typeof answer === "string" ? answer : "") : null;

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  return (
    <div className="flex flex-col items-center gap-3 pt-4">
      <div className="flex items-center gap-3">
        <input
          ref={inputRef}
          value={text}
          disabled={checked}
          inputMode="decimal"
          autoCapitalize="off"
          autoCorrect="off"
          spellCheck={false}
          placeholder="Type a number"
          onChange={(e) => {
            setText(e.target.value);
            onAnswer(e.target.value.trim() ? e.target.value : null);
          }}
          className={`w-52 rounded-2xl border-2 bg-surface px-4 py-4 text-center text-3xl font-bold outline-none placeholder:text-base placeholder:font-medium placeholder:text-muted ${
            ok === null ? "border-line focus:border-accent" : ok ? "border-good text-good" : "border-bad text-bad"
          }`}
          aria-label="Your answer"
        />
        {q.unit && <span className="text-lg font-semibold text-muted">{q.unit}</span>}
      </div>
      <p className="text-sm text-muted">Fractions like 1/4 and percentages like 25% work too.</p>
    </div>
  );
}
