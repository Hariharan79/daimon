import { notFound } from "next/navigation";
import { CourseOverview } from "@/components/course/CourseOverview";
import { courseIds, getCourse } from "@/content/courses";
import type { CourseId } from "@/content/types";

export const dynamicParams = false;

export function generateStaticParams() {
  return courseIds.map((course) => ({ course }));
}

export default async function CoursePage({ params }: { params: Promise<{ course: string }> }) {
  const { course } = await params;
  if (!getCourse(course)) {
    notFound();
  }
  return <CourseOverview courseId={course as CourseId} />;
}
