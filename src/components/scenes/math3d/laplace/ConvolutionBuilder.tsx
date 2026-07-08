"use client";

import { useCallback, useMemo, useState } from "react";
import { Slider } from "@/components/ui/Slider";
import type { SceneProps } from "@/content/types";
import { useScene } from "@/lib/engine/scene";
import { clear, drawAxes, drawCurve, drawPanel, drawReadout, panelPoint, sceneColors, type Panel, type Pt } from "../shared/canvas";

const tRange: [number, number] = [0, 8];
const fRange: [number, number] = [-0.2, 1.4];
const yRange: [number, number] = [-0.5, 1.4];

function force(t: number): number {
  return Math.max(0, Math.sin(1.15 * t) * Math.exp(-0.12 * t));
}

function impulse(t: number): number {
  return t < 0 ? 0 : Math.exp(-0.35 * t) * Math.sin(1.7 * t);
}

function convolved(n: number): Pt[] {
  const dt = 8 / n;
  return Array.from({ length: 230 }, (_, index) => {
    const t = (8 * index) / 229;
    let y = 0;
    for (let k = 0; k < n; k += 1) {
      const tau = (k + 0.5) * dt;
      y += force(tau) * impulse(t - tau) * dt;
    }
    return { x: t, y };
  });
}

export function ConvolutionBuilder({ active }: SceneProps) {
  const [n, setN] = useState(9);
  const forcing = useMemo<Pt[]>(() => Array.from({ length: 180 }, (_, i) => ({ x: (8 * i) / 179, y: force((8 * i) / 179) })), []);
  const output = useMemo<Pt[]>(() => convolved(n), [n]);
  const dense = useMemo<Pt[]>(() => convolved(80), []);

  const draw = useCallback(
    (ctx: CanvasRenderingContext2D) => {
      clear(ctx);
      const w = ctx.canvas.clientWidth;
      const h = ctx.canvas.clientHeight;
      const top: Panel = { x: 34, y: 54, w: w * 0.88, h: h * 0.34 };
      const bottom: Panel = { x: 34, y: h * 0.56, w: w * 0.88, h: h * 0.34 };
      drawPanel(ctx, top, "forcing as many impulse kicks");
      drawAxes(ctx, top, tRange, fRange);
      drawCurve(ctx, top, forcing, tRange, fRange, sceneColors.grey, 2);
      const dt = 8 / n;
      for (let k = 0; k < n; k += 1) {
        const tau = (k + 0.5) * dt;
        const p0 = panelPoint(top, tau, 0, tRange, fRange);
        const p1 = panelPoint(top, tau, force(tau), tRange, fRange);
        ctx.strokeStyle = sceneColors.blue;
        ctx.lineWidth = active ? 2.2 : 1.5;
        ctx.beginPath();
        ctx.moveTo(p0.x, p0.y);
        ctx.lineTo(p1.x, p1.y);
        ctx.stroke();
      }
      drawPanel(ctx, bottom, "sum of shifted impulse responses");
      drawAxes(ctx, bottom, tRange, yRange);
      drawCurve(ctx, bottom, dense, tRange, yRange, sceneColors.grey, 2, [7, 7]);
      drawCurve(ctx, bottom, output, tRange, yRange, sceneColors.blue, 3.2);
      drawReadout(ctx, [`n = ${n} kicks`, "each kick contributes f(τ)h(t-τ)Δτ", "the sum tends to convolution"]);
    },
    [active, dense, forcing, n, output],
  );
  const ref = useScene(draw, [draw]);

  return (
    <div className="grid gap-3 p-3">
      <canvas ref={ref} className="h-[390px] w-full bg-[var(--bg-scene)]" aria-label="Convolution as shifted impulse responses" />
      <Slider label="n" value={n} min={3} max={40} step={1} formatValue={(value) => value.toFixed(0)} onChange={setN} />
    </div>
  );
}
