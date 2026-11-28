import type { Answer } from "@/lib/grade";

/** Props every question component receives from the lesson player. */
export interface QProps<Q> {
  q: Q;
  /** unique key for this question *instance*, used to shuffle options consistently */
  qKey: string;
  /** true once the learner pressed "Check" */
  checked: boolean;
  answer: Answer | null;
  /** call with null if the answer isn't complete yet */
  onAnswer: (a: Answer | null) => void;
}
