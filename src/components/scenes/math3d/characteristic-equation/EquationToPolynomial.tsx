"use client";

import { useEffect, useState } from "react";
import { Katex } from "@/components/ui/Katex";
import { Slider } from "@/components/ui/Slider";
import { smooth } from "@/lib/easing";
import { BLUE, YELLOW } from "@/lib/colors";
import { sceneHudPanelClassName } from "@/lib/engine/draw";
import type { SceneProps } from "@/content/types";
import { useSettingsStore } from "@/state/settings";

function Token({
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
  return (
    <span
      className="absolute text-2xl md:text-3xl"
      style={{
        left: `${x0 + (x1 - x0) * eased}%`,
        top: `${y0 + (y1 - y0) * eased}%`,
        color,
        opacity: 0.25 + 0.75 * eased,
        transform: "translate(-50%, -50%)",
      }}
    >
      <Katex tex={tex} />
    </span>
  );
}

export function EquationToPolynomial({ active }: SceneProps) {
  const [scrub, setScrub] = useState(0);
  const reduced = useSettingsStore((state) => state.effectiveReducedMotion());
  const speed = useSettingsStore((state) => state.speed);
  const progress = reduced ? 1 : scrub;

  useEffect(() => {
    if (!active || reduced) return;
    let raf = 0;
    let start = 0;
    const run = (now: number) => {
      start ||= now;
      const t = ((now - start) / 1000) * speed;
      setScrub((Math.sin(t * 0.58 - Math.PI / 2) + 1) / 2);
      raf = requestAnimationFrame(run);
    };
    raf = requestAnimationFrame(run);
    return () => cancelAnimationFrame(raf);
  }, [active, reduced, speed]);

  return (
    <div className="grid gap-3 p-3">
      <div className="relative min-h-[390px] overflow-visible bg-[var(--bg-scene)]">
        <div className={sceneHudPanelClassName}>substitute y=e^rt, then divide by e^rt</div>
        <div className="absolute left-1/2 top-[24%] flex -translate-x-1/2 items-center gap-2 text-3xl text-[var(--text)]">
          <Katex tex="a y''+b y'+c y=0" />
        </div>
        <Token tex="y''" x0={28} y0={45} x1={34} y1={68} progress={progress} color={BLUE} />
        <Token tex="\longrightarrow" x0={39} y0={45} x1={41} y1={68} progress={progress} />
        <Token tex="r^2" x0={50} y0={45} x1={48} y1={68} progress={progress} color={YELLOW} />
        <Token tex="y'" x0={28} y0={58} x1={56} y1={68} progress={progress} color={BLUE} />
        <Token tex="\longrightarrow" x0={39} y0={58} x1={61} y1={68} progress={progress} />
        <Token tex="r" x0={50} y0={58} x1={66} y1={68} progress={progress} color={YELLOW} />
        <Token tex="y" x0={28} y0={71} x1={73} y1={68} progress={progress} color={BLUE} />
        <Token tex="\longrightarrow" x0={39} y0={71} x1={77} y1={68} progress={progress} />
        <Token tex="1" x0={50} y0={71} x1={81} y1={68} progress={progress} color={YELLOW} />
        <div
          className="absolute left-1/2 top-[84%] -translate-x-1/2 rounded-md border border-[var(--border)] bg-[var(--bg-panel)] px-5 py-3 text-3xl text-[var(--text)]"
          style={{ opacity: smooth(Math.max(0, (progress - 0.45) / 0.45)) }}
        >
          <Katex tex="a r^2+b r+c=0" />
        </div>
      </div>
      <Slider label="\mathrm{morph}" value={scrub} min={0} max={1} step={0.01} formatValue={(value) => `${Math.round(value * 100)}%`} onChange={setScrub} />
    </div>
  );
}
