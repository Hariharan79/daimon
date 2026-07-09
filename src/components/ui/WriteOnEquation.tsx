"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import katex from "katex";
import { smooth } from "@/lib/easing";
import { useSettingsStore } from "@/state/settings";

interface WriteOnEquationProps {
  tex: string;
  duration?: number;
}

export function WriteOnEquation({ tex, duration = 2 }: WriteOnEquationProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(false);
  const [progress, setProgress] = useState(0);
  const reduced = useSettingsStore((state) => state.effectiveReducedMotion());
  const speed = useSettingsStore((state) => state.speed);
  const html = useMemo(
    () =>
      katex.renderToString(tex, {
        displayMode: false,
        throwOnError: false,
        strict: "ignore",
      }),
    [tex],
  );
  const displayProgress = visible ? (reduced ? 1 : progress) : 0;

  useEffect(() => {
    const node = ref.current;
    if (!node) {
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.35 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!visible || reduced) {
      return;
    }
    let raf = 0;
    let start = 0;
    const run = (now: number) => {
      start ||= now;
      const alpha = Math.min(1, ((now - start) / 1000) / (duration / speed));
      setProgress(alpha);
      if (alpha < 1) {
        raf = requestAnimationFrame(run);
      }
    };
    raf = requestAnimationFrame(run);
    return () => cancelAnimationFrame(raf);
  }, [duration, reduced, speed, visible]);

  useLayoutEffect(() => {
    const node = ref.current;
    if (!node) {
      return;
    }
    const chunks = Array.from(node.querySelectorAll<HTMLElement>(".katex-html > .base > span")).filter(
      (chunk) => !chunk.classList.contains("strut") && !chunk.classList.contains("mspace"),
    );
    const lagRatio = Math.min(4 / (chunks.length + 1), 0.2);
    // Manim lag_ratio semantics: child i starts at i·lag·width, every child finishes by progress=1.
    const width = 1 / (1 + lagRatio * Math.max(0, chunks.length - 1));
    chunks.forEach((chunk, index) => {
      const local = Math.max(0, Math.min(1, (displayProgress - index * lagRatio * width) / width));
      const eased = smooth(local);
      chunk.style.display = "inline-block";
      chunk.style.opacity = String(eased);
      chunk.style.clipPath = `inset(0 ${100 - eased * 100}% 0 0)`;
    });
  }, [displayProgress, html]);

  return (
    <div ref={ref} className="my-8 w-full min-w-0 max-w-full overflow-x-auto overflow-y-hidden text-center text-3xl text-[var(--text)] md:text-4xl">
      <span className="inline-block min-w-fit px-1" aria-label={tex} dangerouslySetInnerHTML={{ __html: html }} />
    </div>
  );
}
