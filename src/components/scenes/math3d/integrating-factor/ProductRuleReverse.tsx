"use client";

import { useEffect, useState } from "react";
import { Katex } from "@/components/ui/Katex";
import { Slider } from "@/components/ui/Slider";
import { smooth } from "@/lib/easing";
import { BLUE, GREEN, withAlpha } from "@/lib/colors";
import { sceneHudPanelClassName } from "@/lib/engine/draw";
import type { SceneProps } from "@/content/types";
import { useSettingsStore } from "@/state/settings";

function MorphToken({
  tex,
  x0,
  y0,
  x1,
  y1,
  progress,
  color,
}: {
  tex: string;
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  progress: number;
  color?: string;
}) {
  const eased = smooth(progress);
  const x = x0 + (x1 - x0) * eased;
  const y = y0 + (y1 - y0) * eased;
  return (
    <span className="absolute text-2xl md:text-3xl" style={{ left: `${x}%`, top: `${y}%`, color, transform: "translate(-50%, -50%)" }}>
      <Katex tex={tex} />
    </span>
  );
}

export function ProductRuleReverse({ active }: SceneProps) {
  const [scrub, setScrub] = useState(0);
  const reduced = useSettingsStore((state) => state.effectiveReducedMotion());
  const speed = useSettingsStore((state) => state.speed);
  const progress = reduced ? 1 : scrub;
  const flash = progress > 0.62 && progress < 0.82;

  useEffect(() => {
    if (!active || reduced) return;
    let raf = 0;
    let start = 0;
    const run = (now: number) => {
      start ||= now;
      const t = ((now - start) / 1000) * speed;
      setScrub((Math.sin(t * 0.65 - Math.PI / 2) + 1) / 2);
      raf = requestAnimationFrame(run);
    };
    raf = requestAnimationFrame(run);
    return () => cancelAnimationFrame(raf);
  }, [active, reduced, speed]);

  return (
    <div className="grid gap-3 p-3">
      <div className="relative h-[340px] overflow-hidden bg-[var(--bg-scene)]">
        <div className={sceneHudPanelClassName}>reverse-engineer the product rule</div>
        <div className="absolute left-1/2 top-[18%] flex -translate-x-1/2 items-center gap-2 text-3xl text-[var(--text)]">
          <Katex tex="y'+" />
          <span className="rounded-md px-1 text-[var(--accent)]" style={{ backgroundColor: withAlpha(BLUE, 0.18) }}>
            <Katex tex="p(x)y" />
          </span>
          <Katex tex="=q(x)" />
        </div>

        <MorphToken tex="\mu y'" x0={18} y0={70} x1={31} y1={48} progress={progress} color={BLUE} />
        <MorphToken tex="+" x0={34} y0={70} x1={44} y1={48} progress={progress} />
        <MorphToken tex="\mu' y" x0={48} y0={70} x1={58} y1={48} progress={progress} color={GREEN} />
        <MorphToken tex="(\mu y)' = {}" x0={26} y0={56} x1={22} y1={48} progress={progress} />
        <MorphToken tex="\mu y'" x0={26} y0={82} x1={38} y1={68} progress={progress} color={BLUE} />
        <MorphToken tex="+" x0={42} y0={82} x1={51} y1={68} progress={progress} />
        <MorphToken tex="\mu p y" x0={57} y0={82} x1={65} y1={68} progress={progress} color={GREEN} />

        <div
          className="absolute left-1/2 top-[79%] flex -translate-x-1/2 items-center gap-2 rounded-md border border-[var(--border)] px-4 py-3 text-2xl text-[var(--text)] transition"
          style={{
            borderColor: flash ? "var(--focus)" : "var(--border)",
            background: flash ? "var(--why-bg)" : "var(--bg-panel)",
            opacity: smooth(Math.max(0, (progress - 0.45) / 0.35)),
          }}
        >
          <Katex tex="\mu'=\mu p" />
          <span className="text-[var(--text-dim)]">so</span>
          <Katex tex="\mu=e^{\int p(x)\,dx}" />
        </div>
      </div>
      <Slider label="\mathrm{morph}" value={scrub} min={0} max={1} step={0.01} formatValue={(value) => `${Math.round(value * 100)}%`} onChange={setScrub} />
    </div>
  );
}
