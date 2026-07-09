"use client";

import Link from "next/link";
import type { CSSProperties } from "react";
import { getCourse, lessonKey } from "@/content/courses";
import type { CourseId } from "@/content/types";
import { LessonTitle } from "@/components/layout/LessonTitle";
import { useProgressStore } from "@/state/progress";

export function CourseOverview({ courseId }: { courseId: CourseId }) {
  const course = getCourse(courseId);
  const sectionsSeen = useProgressStore((state) => state.sectionsSeen);
  const completed = useProgressStore((state) => state.completed);

  if (!course) {
    return null;
  }

  return (
    <div className="mx-auto max-w-6xl px-5 py-12" style={{ "--course-accent": course.accentColor } as CSSProperties}>
      <header className="border-b border-[var(--border)] pb-8">
        <div className="text-xs font-semibold uppercase tracking-wide text-[var(--course-accent)]">{course.institution}</div>
        <h1 className="mt-3 font-heading text-5xl text-[var(--text)] md:text-6xl">{course.title}</h1>
        <p className="mt-4 max-w-3xl text-lg leading-8 text-[var(--text-dim)]">{course.blurb}</p>
      </header>
      <section className="mt-8 grid gap-4">
        {course.lessons.map((lesson) => {
          const key = lessonKey(course.id, lesson.slug);
          const seen = sectionsSeen[key]?.length ?? 0;
          const total = lesson.sections.length;
          const isComplete = Boolean(completed[key]);
          const status = isComplete ? "complete ✓" : seen > 0 ? `in progress (${seen}/${total} sections)` : "not started";
          return (
            <Link
              key={lesson.slug}
              href={`/${course.id}/${lesson.slug}`}
              className="grid gap-4 border border-[var(--border)] bg-[var(--bg-panel)] p-5 hover:border-[var(--course-accent)] md:grid-cols-[4rem_1fr_auto]"
            >
              <div className="font-mono text-2xl text-[var(--course-accent)]">{String(lesson.order).padStart(2, "0")}</div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-heading text-2xl text-[var(--text)]">
                    <LessonTitle lesson={lesson} />
                  </h2>
                  {lesson.marquee ? <span className="text-[var(--focus)]">⭐</span> : null}
                </div>
                <p className="mt-2 max-w-3xl text-sm leading-6 text-[var(--text-dim)]">{lesson.tagline}</p>
              </div>
              <div className="self-center text-sm text-[var(--text-dim)]">{status}</div>
            </Link>
          );
        })}
      </section>
    </div>
  );
}
