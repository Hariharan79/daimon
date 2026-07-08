import { BLUE, TEAL } from "@/lib/colors";
import { curlDivergence } from "./math53/curl-divergence";
import { dotCross } from "./math53/dot-cross";
import { gradient } from "./math53/gradient";
import { jacobian } from "./math53/jacobian";
import { lagrange } from "./math53/lagrange";
import { lineIntegrals } from "./math53/line-integrals";
import { parametricCurves } from "./math53/parametric-curves";
import { partialDerivatives } from "./math53/partial-derivatives";
import { unifyingTheorems } from "./math53/unifying-theorems";
import { characteristicEquation } from "./math3d/characteristic-equation";
import { eigenPortraits } from "./math3d/eigen-portraits";
import { integratingFactor } from "./math3d/integrating-factor";
import { laplace } from "./math3d/laplace";
import { phaseLine } from "./math3d/phase-line";
import { resonance } from "./math3d/resonance";
import { seriesSolutions } from "./math3d/series-solutions";
import { slopeFields } from "./math3d/slope-fields";
import { springs } from "./math3d/springs";
import type { Course, CourseId, Lesson } from "./types";

export const courses: Course[] = [
  {
    id: "math53",
    title: "Math 53",
    institution: "UC Berkeley",
    blurb: "Multivariable calculus as geometry first: curves, surfaces, gradients, fields, and the boundary theorems.",
    accentColor: BLUE,
    lessons: [
      parametricCurves,
      dotCross,
      partialDerivatives,
      gradient,
      lagrange,
      jacobian,
      lineIntegrals,
      curlDivergence,
      unifyingTheorems,
    ],
  },
  {
    id: "math3d",
    title: "Math 3D",
    institution: "UC Irvine",
    blurb: "Differential equations through local rules, phase pictures, springs, transforms, and the complex plane.",
    accentColor: TEAL,
    lessons: [
      slopeFields,
      integratingFactor,
      phaseLine,
      characteristicEquation,
      springs,
      resonance,
      eigenPortraits,
      laplace,
      seriesSolutions,
    ],
  },
];

export const courseIds = courses.map((course) => course.id);

export function lessonKey(courseId: CourseId, slug: string): string {
  return `${courseId}/${slug}`;
}

export function getCourse(courseId: string): Course | undefined {
  return courses.find((course) => course.id === courseId);
}

export function getLesson(courseId: string, slug: string): Lesson | undefined {
  return getCourse(courseId)?.lessons.find((lesson) => lesson.slug === slug);
}

export function getLessonPosition(courseId: CourseId, slug: string) {
  const course = getCourse(courseId);
  if (!course) {
    return undefined;
  }
  const index = course.lessons.findIndex((lesson) => lesson.slug === slug);
  if (index < 0) {
    return undefined;
  }
  return {
    lesson: course.lessons[index],
    previous: course.lessons[index - 1],
    next: course.lessons[index + 1],
    index,
  };
}

export function lessonParams() {
  return courses.flatMap((course) => course.lessons.map((lesson) => ({ course: course.id, lesson: lesson.slug })));
}
