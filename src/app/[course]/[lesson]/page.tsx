import { notFound } from "next/navigation";
import { LessonShell } from "@/components/layout/LessonShell";
import { getLesson, lessonParams } from "@/content/courses";
import type { CourseId } from "@/content/types";

export const dynamicParams = false;

export function generateStaticParams() {
  return lessonParams();
}

export default async function LessonPage({ params }: { params: Promise<{ course: string; lesson: string }> }) {
  const { course, lesson } = await params;
  if (!getLesson(course, lesson)) {
    notFound();
  }
  return <LessonShell courseId={course as CourseId} lessonSlug={lesson} />;
}
