"use client";

import { useCallback, useMemo, useState } from "react";
import { Slider } from "@/components/ui/Slider";
import type { SceneProps } from "@/content/types";
import { useScene } from "@/lib/engine/scene";
import { clear, drawAxes, drawCurve, drawPanel, drawReadout, panelPoint, sceneColors, type Panel, type Pt } from "../shared/canvas";
import { sampleFunction } from "../shared/ode";

const tRange: [number, number] = [0, 7];
const yRange: [number, number] = [-0.2, 3.8];
const rRange: [number, number] = [-0.9, 0.9];

function impulse(t: number, a = 2): number {
  return t < a ? 0 : Math.exp(-0.18 * (t - a)) * Math.sin(1.65 * (t - a));
}

export function DeltaLimit({ active }: SceneProps) {
  const [width, setWidth] = useState(0.9);
  const response = useMemo<Pt[]>(() => sampleFunction((t) => impulse(t), tRange, 240), []);
  const softened = useMemo<Pt[]>(
    () => sampleFunction((t) => (impulse(t - width / 2) + impulse(t + width / 2)) / 2, tRange, 240),
    [width],
  );

  const draw = useCallback(
    (ctx: CanvasRenderingContext2D) => {
      clear(ctx);
      const w = ctx.canvas.clientWidth;
      const h = ctx.canvas.clientHeight;
      const pulse: Panel = { x: 32, y: 54, w: w * 0.42, h: h - 108 };
      const graph: Panel = { x: w * 0.54, y: 54, w: w * 0.41, h: h - 108 };
      drawPanel(ctx, pulse, "unit-area pulse");
      drawAxes(ctx, pulse, tRange, yRange);
      const left = 2 - width / 2;
      const right = 2 + width / 2;
      const top = 1 / width;
      const p1 = panelPoint(pulse, left, 0, tRange, yRange);
      const p2 = panelPoint(pulse, right, top, tRange, yRange);
      ctx.fillStyle = sceneColors.blue;
      ctx.globalAlpha = active ? 0.7 : 0.45;
      ctx.fillRect(p1.x, p2.y, p2.x - p1.x, p1.y - p2.y);
      ctx.globalAlpha = 1;
      ctx.strokeStyle = sceneColors.yellow;
      ctx.beginPath();
      const spike = panelPoint(pulse, 2, 3.4, tRange, yRange);
      const base = panelPoint(pulse, 2, 0, tRange, yRange);
      ctx.moveTo(base.x, base.y);
      ctx.lineTo(spike.x, spike.y);
      ctx.stroke();
      drawPanel(ctx, graph, "spring response");
      drawAxes(ctx, graph, tRange, rRange);
      drawCurve(ctx, graph, softened, tRange, rRange, sceneColors.green, 2.5, [6, 6]);
      drawCurve(ctx, graph, response, tRange, rRange, sceneColors.blue, 3.2);
      drawReadout(ctx, [`width = ${width.toFixed(3)}`, `height = ${(1 / width).toFixed(3)}`, "area stays 1"]);
    },
    [active, response, softened, width],
  );
  const ref = useScene(draw, [draw]);

  return (
    <div className="grid gap-3 p-3">
      <canvas ref={ref} className="h-[360px] w-full bg-[var(--bg-scene)]" aria-label="Delta pulse limit and impulse response" />
      <Slider label="\Delta t" value={width} min={0.12} max={1.4} step={0.02} formatValue={(value) => value.toFixed(2)} onChange={setWidth} />
    </div>
  );
}
