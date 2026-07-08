"use client";

import { useCallback, useMemo, useState } from "react";
import { Slider } from "@/components/ui/Slider";
import type { SceneProps } from "@/content/types";
import { useScene } from "@/lib/engine/scene";
import { clear, drawAxes, drawCurve, drawPanel, drawReadout, panelPoint, sceneColors, type Panel, type Pt } from "../shared/canvas";

const xRange: [number, number] = [-1.3, 1.25];
const yRange: [number, number] = [-2.5, 6];

function partial(x: number, terms: number): number {
  let sum = 0;
  let power = 1;
  for (let n = 0; n < terms; n += 1) {
    sum += power;
    power *= x;
  }
  return sum;
}

function trueFn(x: number): number {
  return 1 / (1 - x);
}

function sample(fn: (x: number) => number): Pt[] {
  return Array.from({ length: 260 }, (_, index) => {
    const x = xRange[0] + ((xRange[1] - xRange[0]) * index) / 259;
    const y = fn(x);
    return { x, y: Math.abs(y) > 8 ? Number.NaN : y };
  });
}

export function TaylorHug({ active }: SceneProps) {
  const [terms, setTerms] = useState(5);
  const trueCurve = useMemo<Pt[]>(() => sample(trueFn), []);
  const series = useMemo<Pt[]>(() => sample((x) => partial(x, terms)), [terms]);

  const draw = useCallback(
    (ctx: CanvasRenderingContext2D) => {
      clear(ctx);
      const panel: Panel = { x: 42, y: 58, w: ctx.canvas.clientWidth - 84, h: ctx.canvas.clientHeight - 116 };
      drawPanel(ctx, panel, "partial sums hug until the wall");
      drawAxes(ctx, panel, xRange, yRange);
      drawCurve(ctx, panel, trueCurve, xRange, yRange, sceneColors.grey, 2, [7, 7]);
      drawCurve(ctx, panel, series, xRange, yRange, sceneColors.blue, active ? 3.5 : 2.5);
      const wallA = panelPoint(panel, 1, yRange[0], xRange, yRange);
      const wallB = panelPoint(panel, 1, yRange[1], xRange, yRange);
      ctx.strokeStyle = sceneColors.red;
      ctx.lineWidth = 3;
      ctx.setLineDash([8, 8]);
      ctx.beginPath();
      ctx.moveTo(wallA.x, wallA.y);
      ctx.lineTo(wallB.x, wallB.y);
      ctx.stroke();
      ctx.setLineDash([]);
      drawReadout(ctx, [`1/(1-x)=Σxⁿ`, `${terms} terms`, "radius wall at x = 1"]);
    },
    [active, series, terms, trueCurve],
  );
  const ref = useScene(draw, [draw]);

  return (
    <div className="grid gap-3 p-3">
      <canvas ref={ref} className="h-[350px] w-full bg-[var(--bg-scene)]" aria-label="Taylor partial sums and radius of convergence" />
      <Slider label="terms" value={terms} min={1} max={24} step={1} formatValue={(value) => value.toFixed(0)} onChange={setTerms} />
    </div>
  );
}
