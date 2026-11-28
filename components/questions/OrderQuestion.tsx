"use client";

import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { OrderSteps } from "@/lib/types";
import { shuffleNotSame } from "@/lib/shuffle";
import { useStore } from "@/lib/store";
import type { QProps } from "./types";

/** Tap steps from the pool to build the sequence. Tap a placed step to take it back. */
export function OrderQuestion({ q, qKey, checked, onAnswer }: QProps<OrderSteps>) {
  const { fx } = useStore();
  const pool = useMemo(() => shuffleNotSame(q.items, qKey), [q, qKey]);
  const [placed, setPlaced] = useState<string[]>([]);

  useEffect(() => {
    onAnswer(placed.length === q.items.length ? placed : null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [placed]);

  const remaining = pool.filter((p) => !placed.includes(p));

  return (
    <div className="space-y-5">
      <div>
        <p className="mb-2 text-xs font-bold uppercase tracking-widest text-muted">Your order</p>
        <div className="space-y-2">
          {q.items.map((_, slot) => {
            const text = placed[slot];
            const state = checked && text ? (text === q.items[slot] ? "good" : "bad") : undefined;
            return (
              <div key={slot} className="flex items-center gap-2">
                <span className="kbd">{slot + 1}</span>
                <AnimatePresence mode="popLayout" initial={false}>
                  {text ? (
                    <motion.button
                      key={text}
                      layout
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      type="button"
                      className="tile !min-h-[3rem] flex-1 py-2 text-[0.95rem]"
                      data-state={state ?? "selected"}
                      disabled={checked}
                      onClick={() => {
                        fx("tap");
                        setPlaced((p) => p.filter((x) => x !== text));
                      }}
                    >
                      {text}
                    </motion.button>
                  ) : (
                    <div className="h-12 flex-1 rounded-2xl border-2 border-dashed border-line" />
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>

      {!checked && (
        <div>
          <p className="mb-2 text-xs font-bold uppercase tracking-widest text-muted">Tap to place</p>
          <div className="space-y-2">
            <AnimatePresence initial={false}>
              {remaining.map((item) => (
                <motion.button
                  key={item}
                  layout
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  type="button"
                  className="tile !min-h-[3rem] py-2 text-[0.95rem]"
                  onClick={() => {
                    fx("tap");
                    setPlaced((p) => [...p, item]);
                  }}
                >
                  {item}
                </motion.button>
              ))}
            </AnimatePresence>
          </div>
        </div>
      )}
    </div>
  );
}
