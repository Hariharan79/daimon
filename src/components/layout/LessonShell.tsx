"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { getCourse, getLessonPosition, lessonKey } from "@/content/courses";
import type { CourseId, LessonSection } from "@/content/types";
import { EMPTY_SECTIONS_SEEN, useProgressStore } from "@/state/progress";
import { useSettingsStore } from "@/state/settings";
import { LessonTitle } from "./LessonTitle";

interface LessonShellProps {
  courseId: CourseId;
  lessonSlug: string;
}

function renderBody(section: LessonSection) {
  return typeof section.body === "function" ? section.body() : section.body;
}

function useDesktopSceneLayout(): boolean | null {
  const [matches, setMatches] = useState<boolean | null>(null);

  useEffect(() => {
    const query = window.matchMedia("(min-width: 1024px)");
    const update = () => setMatches(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  return matches;
}

export function LessonShell({ courseId, lessonSlug }: LessonShellProps) {
  const course = getCourse(courseId);
  const position = getLessonPosition(courseId, lessonSlug);
  const lesson = position?.lesson;
  const [activeSectionId, setActiveSectionId] = useState(lesson?.sections[0]?.id ?? "");
  const sectionRefs = useRef<Record<string, HTMLElement | null>>({});
  const fontScale = useSettingsStore((state) => state.fontScale);
  const reduced = useSettingsStore((state) => state.effectiveReducedMotion());
  const markSectionSeen = useProgressStore((state) => state.markSectionSeen);
  const markComplete = useProgressStore((state) => state.markComplete);
  const setLastVisited = useProgressStore((state) => state.setLastVisited);
  const seen = useProgressStore((state) => (lesson ? state.sectionsSeen[lessonKey(courseId, lesson.slug)] ?? EMPTY_SECTIONS_SEEN : EMPTY_SECTIONS_SEEN));
  const completed = useProgressStore((state) => (lesson ? Boolean(state.completed[lessonKey(courseId, lesson.slug)]) : false));
  const isDesktopSceneLayout = useDesktopSceneLayout();

  const activeSection = lesson?.sections.find((section) => section.id === activeSectionId) ?? lesson?.sections[0];
  const activeSceneId = activeSection?.sceneId ?? "";
  const seenSet = useMemo(() => new Set(seen), [seen]);

  useEffect(() => {
    if (!lesson) {
      return;
    }
    setLastVisited(`/${courseId}/${lesson.slug}`);
  }, [courseId, lesson, setLastVisited]);

  useEffect(() => {
    if (!lesson || !activeSectionId) {
      return;
    }
    markSectionSeen(lessonKey(courseId, lesson.slug), activeSectionId);
  }, [activeSectionId, courseId, lesson, markSectionSeen]);

  useEffect(() => {
    if (!lesson) {
      return;
    }
    let raf = 0;
    const updateActiveSection = () => {
      raf = 0;
      const targetY = window.innerHeight * 0.42;
      let best: { id: string; distance: number } | null = null;
      for (const section of lesson.sections) {
        const node = sectionRefs.current[section.id];
        if (!node) continue;
        const rect = node.getBoundingClientRect();
        if (rect.bottom < 0 || rect.top > window.innerHeight) continue;
        const distance = Math.abs(rect.top - targetY);
        if (!best || distance < best.distance) {
          best = { id: section.id, distance };
        }
      }
      if (best) {
        setActiveSectionId(best.id);
      }
    };
    const scheduleUpdate = () => {
      if (raf) return;
      raf = requestAnimationFrame(updateActiveSection);
    };
    scheduleUpdate();
    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate);
    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
    };
  }, [lesson]);

  if (!course || !lesson || !position) {
    return null;
  }

  const ActiveScene = activeSceneId ? lesson.scenes[activeSceneId] : undefined;
  const sectionCount = lesson.sections.length;
  const lessonId = lessonKey(courseId, lesson.slug);

  return (
    <div className="mx-auto max-w-6xl px-5 py-12">
      <header className="mb-10 border-b border-[var(--border)] pb-6">
        <Link className="text-sm font-medium text-[var(--accent)] hover:brightness-110" href={`/${course.id}`}>
          {course.title} · {course.institution}
        </Link>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <h1 className="font-heading text-4xl leading-tight text-[var(--text)] md:text-6xl">
            <LessonTitle lesson={lesson} />
          </h1>
          {lesson.marquee ? (
            <span className="rounded-full border border-[var(--focus)] px-3 py-1 text-xs font-semibold uppercase tracking-wide text-[var(--focus)]">
              ⭐ marquee
            </span>
          ) : null}
        </div>
        <p className="mt-4 max-w-3xl text-lg leading-8 text-[var(--text-dim)]">{lesson.tagline}</p>
        <div className="mt-5 flex gap-2" aria-label="Lesson section progress">
          {lesson.sections.map((section) => (
            <span
              key={section.id}
              className={`h-2.5 w-2.5 rounded-full border border-[var(--border)] ${
                activeSectionId === section.id || seenSet.has(section.id) ? "bg-[var(--accent)]" : "bg-[var(--bg-panel)]"
              }`}
            />
          ))}
        </div>
      </header>

      <div className="grid min-w-0 gap-10 lg:grid-cols-[minmax(0,42rem)_minmax(22rem,1fr)]">
        <article className="grid min-w-0 gap-10">
          {lesson.sections.map((section, index) => {
            const Scene = section.sceneId && activeSectionId === section.id && isDesktopSceneLayout === false ? lesson.scenes[section.sceneId] : undefined;
            return (
              <section
                key={section.id}
                ref={(node) => {
                  sectionRefs.current[section.id] = node;
                }}
                data-section-id={section.id}
                data-section-scene-id={section.sceneId ?? ""}
                className="min-w-0 scroll-mt-28 border-l border-[var(--border)] pl-5"
                style={{ "--lesson-font-scale": fontScale } as CSSProperties}
              >
                <div className="mb-3 text-sm font-semibold text-[var(--accent)]">{String(index + 1).padStart(2, "0")}</div>
                <h2 className="font-heading text-3xl text-[var(--text)]">{section.title}</h2>
                <div
                  className="mt-4 min-w-0 max-w-prose text-[var(--text-dim)]"
                  style={{ fontSize: "calc(16px * var(--lesson-font-scale))", lineHeight: 1.75 }}
                >
                  {renderBody(section)}
                </div>
                {Scene ? (
                  <div className="lesson-scene-frame mt-6 border border-[var(--border)] bg-[var(--bg-scene)] lg:hidden">
                    <Scene active={activeSectionId === section.id} />
                  </div>
                ) : null}
              </section>
            );
          })}

          <footer className="border-t border-[var(--border)] pt-6">
            <button
              type="button"
              className="rounded-md bg-[var(--accent)] px-4 py-3 font-semibold text-[var(--bg-page)] hover:brightness-110"
              onClick={() => markComplete(lessonId)}
            >
              {completed ? "✓ Lesson complete" : "Got it: mark lesson complete"}
            </button>
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {position.previous ? (
                <Link className="border border-[var(--border)] bg-[var(--bg-panel)] p-5 hover:border-[var(--accent)]" href={`/${courseId}/${position.previous.slug}`}>
                  <div className="text-xs font-semibold uppercase tracking-wide text-[var(--text-dim)]">Previous</div>
                  <div className="mt-2 font-heading text-xl text-[var(--text)]">{position.previous.title}</div>
                </Link>
              ) : (
                <Link className="border border-[var(--border)] bg-[var(--bg-panel)] p-5 hover:border-[var(--accent)]" href={`/${courseId}`}>
                  <div className="text-xs font-semibold uppercase tracking-wide text-[var(--text-dim)]">Course</div>
                  <div className="mt-2 font-heading text-xl text-[var(--text)]">Back to overview</div>
                </Link>
              )}
              {position.next ? (
                <Link className="border border-[var(--border)] bg-[var(--bg-panel)] p-5 hover:border-[var(--accent)]" href={`/${courseId}/${position.next.slug}`}>
                  <div className="text-xs font-semibold uppercase tracking-wide text-[var(--text-dim)]">Next</div>
                  <div className="mt-2 font-heading text-xl text-[var(--text)]">{position.next.title}</div>
                </Link>
              ) : (
                <Link className="border border-[var(--border)] bg-[var(--bg-panel)] p-5 hover:border-[var(--accent)]" href={`/${courseId}`}>
                  <div className="text-xs font-semibold uppercase tracking-wide text-[var(--text-dim)]">Finished</div>
                  <div className="mt-2 font-heading text-xl text-[var(--text)]">Review course progress</div>
                </Link>
              )}
            </div>
          </footer>
        </article>

        <aside className="hidden lg:block">
          <div className="lesson-scene-frame sticky top-28 border border-[var(--border)] bg-[var(--bg-scene)]">
            <div
              key={activeSceneId}
              data-sticky-scene-id={activeSceneId}
              className="transition-opacity ease-out"
              style={{ opacity: ActiveScene ? 1 : 0, transitionDuration: reduced ? "0ms" : "220ms" }}
            >
              {ActiveScene && isDesktopSceneLayout === true ? (
                <ActiveScene active />
              ) : (
                <div className="min-h-[360px]" aria-hidden />
              )}
            </div>
          </div>
          <div className="mt-3 text-sm text-[var(--text-dim)]">
            {seenSet.size}/{sectionCount} sections seen
          </div>
        </aside>
      </div>
    </div>
  );
}
