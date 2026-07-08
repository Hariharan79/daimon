import type { ComponentType, ReactNode } from "react";

export type CourseId = "math53" | "math3d";

export interface SceneProps {
  active: boolean;
}

export interface LessonSection {
  id: string;
  title: string;
  body: ReactNode | (() => ReactNode);
  sceneId?: string;
}

export interface Lesson {
  slug: string;
  title: string;
  titleParts?: Array<string | { tex: string }>;
  tagline: string;
  marquee?: boolean;
  order: number;
  sections: LessonSection[];
  scenes: Record<string, ComponentType<SceneProps>>;
}

export interface Course {
  id: CourseId;
  title: string;
  institution: string;
  blurb: string;
  accentColor: string;
  lessons: Lesson[];
}
