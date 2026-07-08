"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { smooth } from "@/lib/easing";
import { useSettingsStore } from "@/state/settings";
import { Katex } from "./Katex";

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
  const tokens = useMemo(() => tex.trim().split(/\s+/), [tex]);
  const lagRatio = Math.min(4 / (tokens.length + 1), 0.2);
  const displayProgress = visible && reduced ? 1 : progress;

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
    if (!visible) {
      return;
    }
    if (reduced) {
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

  return (
    <div ref={ref} className="my-8 overflow-hidden text-center text-3xl text-[var(--text)] md:text-4xl">
      {tokens.map((token, index) => {
        const local = Math.max(0, Math.min(1, (displayProgress - index * lagRatio) / (1 - lagRatio)));
        const eased = smooth(local);
        return (
          <span
            key={`${token}-${index}`}
            className="inline-block px-1 align-middle"
            style={{ opacity: eased, clipPath: `inset(0 ${100 - eased * 100}% 0 0)` }}
          >
            <Katex tex={token} />
          </span>
        );
      })}
    </div>
  );
}
