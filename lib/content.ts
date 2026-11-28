import { SUBJECTS, UNITS } from "./content.generated";
import type { LessonRef, Question, Subject, SubjectId, Unit } from "./types";

export { SUBJECTS };

const subjectById = new Map<string, Subject>(SUBJECTS.map((s) => [s.id, s]));

export function getSubject(id: SubjectId): Subject {
  return subjectById.get(id)!;
}

/** Subjects that actually have lessons yet. */
export const ACTIVE_SUBJECTS: Subject[] = SUBJECTS.filter((s) => UNITS.some((u) => u.subject === s.id));

export function unitsFor(subject: SubjectId): Unit[] {
  return UNITS.filter((u) => u.subject === subject);
}

const pathCache = new Map<SubjectId, LessonRef[]>();

/** The ordered list of lessons that make up a subject's path. */
export function pathFor(subject: SubjectId): LessonRef[] {
  const hit = pathCache.get(subject);
  if (hit) return hit;
  const s = getSubject(subject);
  const refs: LessonRef[] = [];
  for (const unit of unitsFor(subject)) {
    for (const lesson of unit.lessons) refs.push({ lesson, unit, subject: s, index: refs.length });
  }
  pathCache.set(subject, refs);
  return refs;
}

const lessonIndex = new Map<string, LessonRef>();
for (const s of ACTIVE_SUBJECTS) for (const r of pathFor(s.id)) lessonIndex.set(r.lesson.id, r);

export function getLessonRef(lessonId: string): LessonRef | undefined {
  return lessonIndex.get(lessonId);
}

export function allLessonIds(): string[] {
  return [...lessonIndex.keys()];
}

export const questionId = (lessonId: string, i: number) => `${lessonId}#${i}`;

/** Look up a question from a review-queue id like "phil-cave#2". */
export function getQuestionById(id: string): { question: Question; ref: LessonRef } | undefined {
  const [lessonId, idx] = id.split("#");
  const ref = lessonIndex.get(lessonId);
  const question = ref?.lesson.questions[Number(idx)];
  return ref && question ? { question, ref } : undefined;
}

export function totalLessons(subject: SubjectId): number {
  return pathFor(subject).length;
}
