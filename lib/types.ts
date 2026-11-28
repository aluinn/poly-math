// ---------- Content (what lives in /content) ----------

export type SubjectId =
  | "philosophy"
  | "politics"
  | "maths"
  | "economics"
  | "history"
  | "science"
  | "logic"
  | "literature";

export interface Subject {
  id: SubjectId;
  name: string;
  tagline: string;
  icon: string; // emoji
  color: string; // hex accent colour
}

interface QBase {
  /** Shown after answering, whether right or wrong. */
  explanation: string;
}

export interface MCQ extends QBase {
  type: "mcq";
  prompt: string;
  options: string[];
  answer: number; // index into options
}

export interface TrueFalse extends QBase {
  type: "tf";
  prompt: string; // a statement
  answer: boolean;
}

export interface MatchPairs extends QBase {
  type: "match";
  prompt: string;
  pairs: { left: string; right: string }[];
}

export interface OrderSteps extends QBase {
  type: "order";
  prompt: string;
  items: string[]; // written in the CORRECT order; the app shuffles them
}

export interface FillBlank extends QBase {
  type: "fill";
  prompt: string; // contains "___" where the blank goes
  answer: string;
  /** Tap-to-choose word bank. If omitted, the learner types the answer. */
  bank?: string[];
  /** Other spellings that count as correct. */
  accept?: string[];
}

export interface SpotFallacy extends QBase {
  type: "fallacy";
  prompt: string; // e.g. "Which fallacy is this?"
  argument: string; // the flawed argument
  options: string[];
  answer: number;
}

export interface NumericAnswer extends QBase {
  type: "numeric";
  prompt: string;
  answer: number;
  tolerance?: number; // default 0
  unit?: string;
}

export type Question =
  | MCQ
  | TrueFalse
  | MatchPairs
  | OrderSteps
  | FillBlank
  | SpotFallacy
  | NumericAnswer;

export interface GoDeeper {
  title: string;
  kind: "book" | "essay" | "sep" | "wikipedia" | "video" | "other";
  url?: string;
  note?: string;
}

export interface Lesson {
  id: string; // globally unique, e.g. "phil-socratic-method"
  title: string;
  blurb: string; // one-sentence teaser
  /** Optional short intro shown before the first question (2-4 sentences). */
  intro?: string;
  questions: Question[];
  goDeeper: GoDeeper;
}

export interface Unit {
  id: string;
  subject: SubjectId;
  title: string;
  description: string;
  lessons: Lesson[];
}

// ---------- Flattened, ready-to-use content ----------

export interface LessonRef {
  lesson: Lesson;
  unit: Unit;
  subject: Subject;
  /** Position within the subject path (0-based). */
  index: number;
}

// ---------- Progress (what we save on the device) ----------

export interface ReviewItem {
  id: string; // `${lessonId}#${questionIndex}`
  ease: number; // SM-2 ease factor, starts 2.5
  interval: number; // days
  reps: number; // consecutive correct reviews
  lapses: number;
  due: string; // YYYY-MM-DD
}

export interface LessonRecord {
  completions: number;
  bestScore: number; // 0..1
  lastDate: string;
}

export interface Settings {
  dailyGoal: 5 | 10 | 20;
  theme: "dark" | "light";
  sound: boolean;
  haptics: boolean;
}

export interface Progress {
  version: 1;
  xp: number;
  xpBySubject: Partial<Record<SubjectId, number>>;
  xpByDate: Record<string, number>;
  streak: { current: number; longest: number; lastActive: string | null };
  freezes: number;
  freezeLog: string[]; // dates a freeze was automatically used
  lessons: Record<string, LessonRecord>;
  review: Record<string, ReviewItem>;
  settings: Settings;
}
