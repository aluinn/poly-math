import { allLessonIds } from "@/lib/content";
import { LessonPlayer } from "@/components/LessonPlayer";

// Build one page per lesson ahead of time, so every lesson works offline.
export function generateStaticParams() {
  return allLessonIds().map((id) => ({ id }));
}
export const dynamicParams = false;

export default async function LessonPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <LessonPlayer lessonId={id} />;
}
