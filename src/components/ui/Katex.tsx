"use client";

import { useEffect, useRef } from "react";
import katex from "katex";

interface KatexProps {
  tex: string;
  display?: boolean;
  color?: string;
}

export function Katex({ tex, display = false, color }: KatexProps) {
  const ref = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    if (!ref.current) {
      return;
    }
    katex.render(tex, ref.current, {
      displayMode: display,
      throwOnError: false,
      strict: "ignore",
    });
  }, [tex, display]);

  if (display) {
    return (
      <span className="block w-full min-w-0 max-w-full overflow-x-auto overflow-y-hidden text-center">
        <span ref={ref} style={{ color }} aria-label={tex} />
      </span>
    );
  }

  return <span ref={ref} style={{ color }} aria-label={tex} />;
}
