"use client";

import { useEffect, useMemo } from "react";
import { motion } from "framer-motion";
import type { MCQ, SpotFallacy, TrueFalse } from "@/lib/types";
import { seededShuffle } from "@/lib/shuffle";
import { useStore } from "@/lib/store";
import type { QProps } from "./types";

/** Shared look for answers where you tap exactly one tile. */
function Tile({
  state,
  onClick,
  disabled,
  hint,
  children,
}: {
  state: "idle" | "selected" | "good" | "bad";
  onClick: () => void;
  disabled: boolean;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <motion.button
      type="button"
      className="tile"
      data-state={state === "idle" ? undefined : state}
      onClick={onClick}
      disabled={disabled}
      animate={
        state === "bad"
          ? { x: [0, -8, 8, -6, 6, 0] }
          : state === "good"
            ? { scale: [1, 1.03, 1] }
            : { x: 0, scale: 1 }
      }
      transition={{ duration: 0.4 }}
    >
      {hint && <span className="kbd">{hint}</span>}
      <span className="flex-1">{children}</span>
    </motion.button>
  );
}

export function Choice({ q, qKey, checked, answer, onAnswer }: QProps<MCQ | SpotFallacy>) {
  const { fx } = useStore();
  const order = useMemo(() => seededShuffle(q.options.map((_, i) => i), qKey), [q, qKey]);

  // Keyboard: press 1–4 to choose (handy on Mac).
  useEffect(() => {
    if (checked) return;
    const onKey = (e: KeyboardEvent) => {
      const n = Number(e.key);
      if (n >= 1 && n <= order.length && !(e.target instanceof HTMLInputElement)) {
        fx("tap");
        onAnswer(order[n - 1]);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [checked, order, onAnswer, fx]);

  return (
    <div className="space-y-3">
      {q.type === "fallacy" && (
        <blockquote className="card border-l-4 !border-l-accent p-4 font-serif text-lg italic leading-relaxed">
          {q.argument}
        </blockquote>
      )}
      <div className="space-y-3 pt-1">
        {order.map((orig, pos) => {
          const chosen = answer === orig;
          const state = checked
            ? orig === q.answer
              ? "good"
              : chosen
                ? "bad"
                : "idle"
            : chosen
              ? "selected"
              : "idle";
          return (
            <Tile
              key={orig}
              state={state}
              disabled={checked}
              hint={String(pos + 1)}
              onClick={() => {
                fx("tap");
                onAnswer(orig);
              }}
            >
              {q.options[orig]}
            </Tile>
          );
        })}
      </div>
    </div>
  );
}

export function TrueFalseQ({ q, checked, answer, onAnswer }: QProps<TrueFalse>) {
  const { fx } = useStore();
  return (
    <div className="grid grid-cols-2 gap-3 pt-1">
      {[true, false].map((val) => {
        const chosen = answer === val;
        const state = checked
          ? val === q.answer
            ? "good"
            : chosen
              ? "bad"
              : "idle"
          : chosen
            ? "selected"
            : "idle";
        return (
          <Tile
            key={String(val)}
            state={state}
            disabled={checked}
            onClick={() => {
              fx("tap");
              onAnswer(val);
            }}
          >
            <span className="block py-3 text-center text-lg font-extrabold tracking-wide">{val ? "True" : "False"}</span>
          </Tile>
        );
      })}
    </div>
  );
}
