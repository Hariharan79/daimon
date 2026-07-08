"use client";

import { useCallback, useState } from "react";
import { BLUE, GREEN, GREY_B, YELLOW } from "@/lib/colors";
import { smooth } from "@/lib/easing";
import { axes, dashedLine, dot, functionCurve, grid, label, vector } from "@/lib/engine/draw";
import { useScene } from "@/lib/engine/scene";
import type { CoordinateSpace } from "@/lib/engine/space";
import { PlayButton } from "@/components/ui/PlayButton";
import { Slider } from "@/components/ui/Slider";
import { WriteOnEquation } from "@/components/ui/WriteOnEquation";
import { WhyCallout } from "@/components/ui/WhyCallout";
import { PauseAndPonder } from "@/components/ui/PauseAndPonder";
import { Katex } from "@/components/ui/Katex";
import { useSettingsStore } from "@/state/settings";

function drawDemo(
  ctx: CanvasRenderingContext2D,
  space: CoordinateSpace,
  t: number,
  frequency: number,
  playing: boolean,
) {
  const bg = getComputedStyle(document.documentElement).getPropertyValue("--bg-scene");
  ctx.clearRect(0, 0, ctx.canvas.clientWidth, ctx.canvas.clientHeight);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, ctx.canvas.clientWidth, ctx.canvas.clientHeight);

  space.setCenter({ x: 1.5, y: 0 });
  grid(ctx, space, 0.5, { alpha: 0.22, width: 1 });
  axes(ctx, space, { ticks: true, progress: smooth(Math.min(1, t / 1.2)), width: 3 });

  const curveProgress = smooth(Math.max(0, Math.min(1, (t - 0.7) / 2.2)));
  functionCurve(ctx, space, (x) => Math.sin(frequency * x), [-Math.PI, Math.PI * 2.5], {
    color: BLUE,
    width: 4,
    progress: curveProgress,
  });

  const theta = (playing ? t : 0) * frequency;
  const origin = { x: -2.8, y: 0 };
  const radius = 1;
  const tip = { x: origin.x + Math.cos(theta) * radius, y: Math.sin(theta) * radius };
  ctx.strokeStyle = GREY_B;
  ctx.lineWidth = 2;
  ctx.beginPath();
  const center = space.toPx(origin);
  ctx.arc(center.x, center.y, space.scalePx(radius), 0, Math.PI * 2);
  ctx.stroke();
  vector(ctx, space, origin, tip, { color: YELLOW, width: 4 });
  dot(ctx, space, tip, 0.08, YELLOW);
  dashedLine(ctx, space, tip, { x: tip.x, y: 0 }, { color: GREEN, width: 2 });
  vector(ctx, space, { x: tip.x, y: 0 }, { x: tip.x, y: tip.y }, { color: GREEN, width: 3 });
  label(ctx, space, "sin(theta)", { x: tip.x + 0.1, y: tip.y / 2 }, GREEN);
}

export function DemoExperience() {
  const [frequency, setFrequency] = useState(1);
  const [playing, setPlaying] = useState(true);
  const reduced = useSettingsStore((state) => state.effectiveReducedMotion());
  const draw = useCallback(
    (ctx: CanvasRenderingContext2D, space: CoordinateSpace, t: number) => {
      drawDemo(ctx, space, reduced ? 10 : t, frequency, playing && !reduced);
    },
    [frequency, playing, reduced],
  );
  const canvasRef = useScene(draw, [draw]);

  return (
    <div className="mx-auto max-w-6xl px-5 py-10">
      <div className="mb-6">
        <h1 className="font-heading text-4xl text-[var(--text)] md:text-5xl">Euler&apos;s rotating shadow</h1>
        <p className="mt-3 max-w-2xl text-[var(--text-dim)]">
          A unit vector rotates on the circle; its vertical shadow is the sine wave being drawn.
        </p>
      </div>
      <section className="grid gap-4">
        <canvas
          ref={canvasRef}
          className="h-[520px] w-full border border-[var(--border)] bg-[var(--bg-scene)]"
          aria-label="Animated sine curve and rotating unit vector"
        />
        <div className="flex flex-col gap-4 border border-[var(--border)] bg-[var(--bg-panel)] p-4 md:flex-row md:items-end">
          <div className="flex-1">
            <Slider
              label="frequency"
              min={0.5}
              max={3}
              step={0.05}
              value={frequency}
              formatValue={(value) => value.toFixed(2)}
              onChange={setFrequency}
            />
          </div>
          <PlayButton state={playing ? "pause" : "play"} onClick={() => setPlaying((value) => !value)} />
        </div>
      </section>
      <WriteOnEquation tex="e^{i\\theta} = \\cos\\theta + i\\sin\\theta" />
      <WhyCallout>
        <p>
          Multiplication by <Katex tex="e^{i\\theta}" /> rotates without changing length, so the real and imaginary
          shadows have to be cosine and sine.
        </p>
      </WhyCallout>
      <PauseAndPonder
        question={<p>What changes in the picture if the frequency slider doubles?</p>}
        answer={<p>The vector sweeps twice as fast, so the sine wave completes twice as many cycles over the same x-range.</p>}
      />
    </div>
  );
}
