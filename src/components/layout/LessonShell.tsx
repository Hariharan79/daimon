"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { getCourse, getLessonPosition, lessonKey } from "@/content/courses";
import type { CourseId, LessonSection } from "@/content/types";
import { smooth } from "@/lib/easing";
import { EMPTY_SECTIONS_SEEN, useProgressStore } from "@/state/progress";
import { useSettingsStore } from "@/state/settings";

interface LessonShellProps {
  courseId: CourseId;
  lessonSlug: string;
}

function renderBody(section: LessonSection) {
  return typeof section.body === "function" ? section.body() : section.body;
}

export function LessonShell({ courseId, lessonSlug }: LessonShellProps) {
  const course = getCourse(courseId);
  const position = getLessonPosition(courseId, lessonSlug);
  const lesson = position?.lesson;
  const [activeSectionId, setActiveSectionId] = useState(lesson?.sections[0]?.id ?? "");
  const [currentSceneId, setCurrentSceneId] = useState(lesson?.sections[0]?.sceneId ?? "");
  const [previousSceneId, setPreviousSceneId] = useState<string | undefined>();
  const [fade, setFade] = useState(1);
  const sectionRefs = useRef<Record<string, HTMLElement | null>>({});
  const fontScale = useSettingsStore((state) => state.fontScale);
  const reduced = useSettingsStore((state) => state.effectiveReducedMotion());
  const markSectionSeen = useProgressStore((state) => state.markSectionSeen);
  const markComplete = useProgressStore((state) => state.markComplete);
  const setLastVisited = useProgressStore((state) => state.setLastVisited);
  const seen = useProgressStore((state) => (lesson ? state.sectionsSeen[lessonKey(courseId, lesson.slug)] ?? EMPTY_SECTIONS_SEEN : EMPTY_SECTIONS_SEEN));
  const completed = useProgressStore((state) => (lesson ? Boolean(state.completed[lessonKey(courseId, lesson.slug)]) : false));

  const activeSection = lesson?.sections.find((section) => section.id === activeSectionId) ?? lesson?.sections[0];
  const activeSceneId = activeSection?.sceneId ?? currentSceneId;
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
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => Math.abs(a.boundingClientRect.top) - Math.abs(b.boundingClientRect.top))[0];
        const id = visible?.target.getAttribute("data-section-id");
        if (id) {
          setActiveSectionId(id);
        }
      },
      { rootMargin: "-35% 0px -45% 0px", threshold: 0 },
    );
    lesson.sections.forEach((section) => {
      const node = sectionRefs.current[section.id];
      if (node) {
        observer.observe(node);
      }
    });
    return () => observer.disconnect();
  }, [lesson]);

  useEffect(() => {
    if (!activeSceneId || activeSceneId === currentSceneId) {
      return;
    }
    if (reduced) {
      const raf = requestAnimationFrame(() => {
        setPreviousSceneId(undefined);
        setCurrentSceneId(activeSceneId);
        setFade(1);
      });
      return () => cancelAnimationFrame(raf);
    }
    let raf = 0;
    let start = 0;
    const fromSceneId = currentSceneId;
    const run = (now: number) => {
      start ||= now;
      const alpha = Math.min(1, (now - start) / 520);
      setPreviousSceneId(fromSceneId);
      setCurrentSceneId(activeSceneId);
      setFade(smooth(alpha));
      if (alpha < 1) {
        raf = requestAnimationFrame(run);
      } else {
        setPreviousSceneId(undefined);
      }
    };
    raf = requestAnimationFrame(run);
    return () => cancelAnimationFrame(raf);
  }, [activeSceneId, currentSceneId, reduced]);

  if (!course || !lesson || !position) {
    return null;
  }

  const sceneIds = Array.from(new Set(lesson.sections.map((section) => section.sceneId).filter(Boolean))) as string[];
  const sectionCount = lesson.sections.length;
  const lessonId = lessonKey(courseId, lesson.slug);

  return (
    <div className="mx-auto max-w-7xl px-5 py-8">
      <header className="mb-10 border-b border-[var(--border)] pb-6">
        <Link className="text-sm font-medium text-[var(--accent)] hover:brightness-110" href={`/${course.id}`}>
          {course.title} · {course.institution}
        </Link>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <h1 className="font-heading text-4xl leading-tight text-[var(--text)] md:text-6xl">{lesson.title}</h1>
          {lesson.marquee ? (
            <span className="rounded-full border border-[var(--focus)] px-3 py-1 text-xs font-semibold uppercase text-[var(--focus)]">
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

      <div className="grid gap-10 lg:grid-cols-[minmax(0,42rem)_minmax(22rem,1fr)]">
        <article className="grid gap-10">
          {lesson.sections.map((section, index) => {
            const Scene = section.sceneId ? lesson.scenes[section.sceneId] : undefined;
            return (
              <section
                key={section.id}
                ref={(node) => {
                  sectionRefs.current[section.id] = node;
                }}
                data-section-id={section.id}
                className="scroll-mt-28 border-l border-[var(--border)] pl-5"
                style={{ "--lesson-font-scale": fontScale } as CSSProperties}
              >
                <div className="mb-3 text-sm font-semibold text-[var(--accent)]">{String(index + 1).padStart(2, "0")}</div>
                <h2 className="font-heading text-3xl text-[var(--text)]">{section.title}</h2>
                <div
                  className="mt-4 max-w-prose text-[var(--text-dim)]"
                  style={{ fontSize: "calc(16px * var(--lesson-font-scale))", lineHeight: 1.75 }}
                >
                  {renderBody(section)}
                </div>
                {Scene ? (
                  <div className="mt-6 overflow-hidden border border-[var(--border)] bg-[var(--bg-scene)] lg:hidden">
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
              {completed ? "✓ Lesson complete" : "Got it - mark lesson complete"}
            </button>
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {position.previous ? (
                <Link className="border border-[var(--border)] bg-[var(--bg-panel)] p-4 hover:border-[var(--accent)]" href={`/${courseId}/${position.previous.slug}`}>
                  <div className="text-xs uppercase text-[var(--text-dim)]">Previous</div>
                  <div className="mt-2 font-heading text-xl text-[var(--text)]">{position.previous.title}</div>
                </Link>
              ) : (
                <Link className="border border-[var(--border)] bg-[var(--bg-panel)] p-4 hover:border-[var(--accent)]" href={`/${courseId}`}>
                  <div className="text-xs uppercase text-[var(--text-dim)]">Course</div>
                  <div className="mt-2 font-heading text-xl text-[var(--text)]">Back to overview</div>
                </Link>
              )}
              {position.next ? (
                <Link className="border border-[var(--border)] bg-[var(--bg-panel)] p-4 hover:border-[var(--accent)]" href={`/${courseId}/${position.next.slug}`}>
                  <div className="text-xs uppercase text-[var(--text-dim)]">Next</div>
                  <div className="mt-2 font-heading text-xl text-[var(--text)]">{position.next.title}</div>
                </Link>
              ) : (
                <Link className="border border-[var(--border)] bg-[var(--bg-panel)] p-4 hover:border-[var(--accent)]" href={`/${courseId}`}>
                  <div className="text-xs uppercase text-[var(--text-dim)]">Finished</div>
                  <div className="mt-2 font-heading text-xl text-[var(--text)]">Review course progress</div>
                </Link>
              )}
            </div>
          </footer>
        </article>

        <aside className="hidden lg:block">
          <div className="sticky top-28 max-h-[80vh] overflow-hidden border border-[var(--border)] bg-[var(--bg-scene)]">
            <div className="relative aspect-[4/3] max-h-[80vh] min-h-[360px]">
              {sceneIds.map((sceneId) => {
                const Scene = lesson.scenes[sceneId];
                const isCurrent = sceneId === currentSceneId;
                const isPrevious = sceneId === previousSceneId;
                const opacity = isCurrent ? fade : isPrevious ? 1 - fade : 0;
                return (
                  <div key={sceneId} className="absolute inset-0" style={{ opacity }}>
                    <Scene active={isCurrent && fade > 0.5} />
                  </div>
                );
              })}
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
