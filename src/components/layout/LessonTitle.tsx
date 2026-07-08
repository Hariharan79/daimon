"use client";

import { Fragment } from "react";
import type { Lesson } from "@/content/types";
import { Katex } from "@/components/ui/Katex";

export function LessonTitle({ lesson }: { lesson: Pick<Lesson, "title" | "titleParts"> }) {
  const parts = lesson.titleParts ?? [lesson.title];
  return (
    <>
      {parts.map((part, index) =>
        typeof part === "string" ? (
          <Fragment key={`${part}-${index}`}>{part}</Fragment>
        ) : (
          <Katex key={`${part.tex}-${index}`} tex={part.tex} />
        ),
      )}
    </>
  );
}
