"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import type { MatchPairs } from "@/lib/types";
import { shuffleNotSame } from "@/lib/shuffle";
import { useStore } from "@/lib/store";
import type { QProps } from "./types";

/**
 * Tap one item on the left, then its partner on the right.
 * Right pair: both lock in. Wrong pair: a shake, and it counts as a mistake.
 */
export function MatchQuestion({ q, qKey, checked, onAnswer }: QProps<MatchPairs>) {
  const { fx } = useStore();
  const rightOrder = useMemo(
    () => shuffleNotSame(q.pairs.map((_, i) => i), qKey),
    [q, qKey],
  );
  const [selLeft, setSelLeft] = useState<number | null>(null);
  const [done, setDone] = useState<Set<number>>(new Set());
  const [mistakes, setMistakes] = useState(0);
  const [wrong, setWrong] = useState<{ l: number; r: number } | null>(null);

  function pickRight(r: number) {
    if (selLeft === null || checked) return;
    if (selLeft === r) {
      fx("correct");
      const next = new Set(done).add(r);
      setDone(next);
      setSelLeft(null);
      if (next.size === q.pairs.length) onAnswer({ mistakes });
    } else {
      fx("wrong");
      setMistakes((m) => m + 1);
      setWrong({ l: selLeft, r });
      setSelLeft(null);
      setTimeout(() => setWrong(null), 450);
    }
  }

  const stateOf = (side: "l" | "r", i: number) => {
    if (done.has(i)) return "done";
    if (wrong && wrong[side] === i) return "bad";
    if (side === "l" && selLeft === i) return "selected";
    return undefined;
  };

  return (
    <div>
      <p className="mb-3 text-sm text-muted">Tap an item on the left, then its match on the right.</p>
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-3">
          {q.pairs.map((p, i) => (
            <motion.button
              key={i}
              type="button"
              className="tile !min-h-[4.25rem] text-[0.95rem]"
              data-state={stateOf("l", i)}
              disabled={done.has(i) || checked}
              animate={stateOf("l", i) === "bad" ? { x: [0, -6, 6, -4, 4, 0] } : { x: 0 }}
              onClick={() => {
                fx("tap");
                setSelLeft(i);
              }}
            >
              {p.left}
            </motion.button>
          ))}
        </div>
        <div className="space-y-3">
          {rightOrder.map((i) => (
            <motion.button
              key={i}
              type="button"
              className="tile !min-h-[4.25rem] text-[0.85rem] font-medium"
              data-state={stateOf("r", i)}
              disabled={done.has(i) || checked || selLeft === null}
              animate={stateOf("r", i) === "bad" ? { x: [0, -6, 6, -4, 4, 0] } : { x: 0 }}
              onClick={() => pickRight(i)}
            >
              {q.pairs[i].right}
            </motion.button>
          ))}
        </div>
      </div>
      {mistakes > 0 && !checked && (
        <p className="mt-3 text-sm text-muted">
          {mistakes} wrong {mistakes === 1 ? "try" : "tries"} so far
        </p>
      )}
    </div>
  );
}
