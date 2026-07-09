"use client";

import Link from "next/link";
import { useCallback, type CSSProperties } from "react";
import { courses, getCourse, getLesson, lessonKey } from "@/content/courses";
import { colormap, GREY_D } from "@/lib/colors";
import { clearScene, grid } from "@/lib/engine/draw";
import { useScene } from "@/lib/engine/scene";
import type { CoordinateSpace } from "@/lib/engine/space";
import { useProgressStore } from "@/state/progress";
import { useSettingsStore } from "@/state/settings";

function drawAmbient(ctx: CanvasRenderingContext2D, space: CoordinateSpace, t: number) {
  clearScene(ctx);
  space.setCenter({ x: 0, y: 0 });
  grid(ctx, space, 0.75, { color: GREY_D, alpha: 0.12, width: 1 });
  for (let i = 0; i < 48; i += 1) {
    const seed = i * 2.399;
    const x = ((Math.cos(seed) * 3.5 + t * 0.08 + 5) % 10) - 5;
    const y = Math.sin(seed * 1.3 + t * 0.18) * 2.8;
    const p = space.toPx({ x, y });
    ctx.globalAlpha = 0.11;
    ctx.fillStyle = colormap((Math.sin(seed + t * 0.2) + 1) / 2);
    ctx.beginPath();
    ctx.arc(p.x, p.y, 2.4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function AmbientCanvas() {
  const reduced = useSettingsStore((state) => state.effectiveReducedMotion());
  const draw = useCallback((ctx: CanvasRenderingContext2D, space: CoordinateSpace, t: number) => {
    drawAmbient(ctx, space, reduced ? 0 : t);
  }, [reduced]);
  const ref = useScene(draw, [draw]);
  return <canvas ref={ref} className="absolute inset-0 h-full w-full opacity-80" aria-hidden />;
}

export function HomeExperience() {
  const sectionsSeen = useProgressStore((state) => state.sectionsSeen);
  const completed = useProgressStore((state) => state.completed);
  const lastVisited = useProgressStore((state) => state.lastVisited);
  const parts = lastVisited?.split("/").filter(Boolean);
  const lastCourse = parts ? getCourse(parts[0]) : undefined;
  const lastLesson = parts && lastCourse ? getLesson(parts[0], parts[1]) : undefined;

  return (
    <div>
      <section className="relative min-h-[520px] overflow-hidden border-b border-[var(--border)]">
        <AmbientCanvas />
        <div className="relative mx-auto flex min-h-[520px] max-w-6xl flex-col justify-center px-5 py-16">
          <h1 className="font-heading text-6xl leading-none text-[var(--text)] md:text-8xl">daimon</h1>
          <p className="mt-6 max-w-2xl text-2xl leading-9 text-[var(--stroke)]">
            See why the math is true, not just that it is.
          </p>
        </div>
      </section>

      <main className="mx-auto max-w-6xl px-5 py-12">
        {lastVisited && lastLesson && lastCourse ? (
          <Link
            href={lastVisited}
            className="mb-8 block border border-[var(--border)] bg-[var(--bg-panel)] p-5 hover:border-[var(--accent)]"
          >
            <div className="text-xs font-semibold uppercase tracking-wide text-[var(--accent)]">Continue where you left off</div>
            <div className="mt-2 font-heading text-3xl text-[var(--text)]">{lastLesson.title}</div>
            <p className="mt-2 text-sm text-[var(--text-dim)]">
              {lastCourse.title} · {lastLesson.tagline}
            </p>
          </Link>
        ) : null}

        <section className="grid gap-4 md:grid-cols-2">
          {courses.map((course) => {
            const total = course.lessons.length;
            const completeCount = course.lessons.filter((lesson) => completed[lessonKey(course.id, lesson.slug)]).length;
            const seenCount = course.lessons.reduce((sum, lesson) => sum + (sectionsSeen[lessonKey(course.id, lesson.slug)]?.length ?? 0), 0);
            const sectionTotal = course.lessons.reduce((sum, lesson) => sum + lesson.sections.length, 0);
            const percent = sectionTotal === 0 ? 0 : Math.round((seenCount / sectionTotal) * 100);
            return (
              <Link
                key={course.id}
                href={`/${course.id}`}
                className="border border-[var(--border)] bg-[var(--bg-panel)] p-5 hover:border-[var(--course-accent)]"
                style={{ "--course-accent": course.accentColor } as CSSProperties}
              >
                <div className="text-xs font-semibold uppercase tracking-wide text-[var(--course-accent)]">{course.institution}</div>
                <h2 className="mt-2 font-heading text-4xl text-[var(--text)]">{course.title}</h2>
                <p className="mt-3 text-sm leading-6 text-[var(--text-dim)]">{course.blurb}</p>
                <div className="mt-5 flex items-center justify-between text-sm text-[var(--text-dim)]">
                  <span>{total} lessons</span>
                  <span>{completeCount}/{total} complete</span>
                </div>
                <div className="mt-3 h-2 bg-[var(--stroke-dim)]">
                  <div className="h-full bg-[var(--course-accent)]" style={{ width: `${percent}%` }} />
                </div>
              </Link>
            );
          })}
        </section>

        <section className="mt-10 grid gap-4 border-y border-[var(--border)] py-6 md:grid-cols-3">
          {[
            ["Why-first", "Start from the geometric pressure that makes the formula feel inevitable."],
            ["Touch everything", "Scenes are built for dragging, sliding, probing, and testing your guess."],
            ["Make it yours", "Theme, motion, font scale, rigor, and angle units stay under your control."],
          ].map(([title, body]) => (
            <div key={title}>
              <h2 className="font-heading text-2xl text-[var(--text)]">{title}</h2>
              <p className="mt-2 text-sm leading-6 text-[var(--text-dim)]">{body}</p>
            </div>
          ))}
        </section>

        <footer className="pt-8 text-sm leading-6 text-[var(--text-dim)]">
          Inspired by the pedagogy of 3Blue1Brown. Not affiliated. Curricula mapped from UC Berkeley Math 53 & UC Irvine
          Math 3D.
        </footer>
      </main>
    </div>
  );
}
