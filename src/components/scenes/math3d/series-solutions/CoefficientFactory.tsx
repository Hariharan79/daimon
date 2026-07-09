"use client";

import { useCallback, useMemo, useState } from "react";
import { Slider } from "@/components/ui/Slider";
import type { SceneProps } from "@/content/types";
import { useScene } from "@/lib/engine/scene";
import { clear, drawAxes, drawCurve, drawPanel, sceneColors, type Panel, type Pt } from "../shared/canvas";

const xRange: [number, number] = [-2.5, 2.5];
const yRange: [number, number] = [-4, 4];

function coefficients(a0: number, a1: number, count: number): number[] {
  const a = Array(count).fill(0) as number[];
  a[0] = a0;
  a[1] = a1;
  a[2] = 0;
  for (let n = 1; n < count - 2; n += 1) {
    a[n + 2] = a[n - 1] / ((n + 2) * (n + 1));
  }
  return a;
}

function seriesValue(x: number, coeffs: number[], terms: number): number {
  let sum = 0;
  let power = 1;
  for (let i = 0; i < terms; i += 1) {
    sum += coeffs[i] * power;
    power *= x;
  }
  return sum;
}

function rk4Ground(a0: number, a1: number): Pt[] {
  const step = 0.025;
  const forward: Pt[] = [];
  let x = 0;
  let y = a0;
  let v = a1;
  for (let i = 0; i < 110; i += 1) {
    forward.push({ x, y });
    const advance = (xx: number, yy: number, vv: number, h: number) => ({ dy: vv, dv: xx * yy, h });
    const k1 = advance(x, y, v, step);
    const k2 = advance(x + step / 2, y + (step * k1.dy) / 2, v + (step * k1.dv) / 2, step);
    const k3 = advance(x + step / 2, y + (step * k2.dy) / 2, v + (step * k2.dv) / 2, step);
    const k4 = advance(x + step, y + step * k3.dy, v + step * k3.dv, step);
    y += (step / 6) * (k1.dy + 2 * k2.dy + 2 * k3.dy + k4.dy);
    v += (step / 6) * (k1.dv + 2 * k2.dv + 2 * k3.dv + k4.dv);
    x += step;
  }
  const backward: Pt[] = [];
  x = 0;
  y = a0;
  v = a1;
  for (let i = 0; i < 110; i += 1) {
    const h = -step;
    backward.push({ x, y });
    const k1 = { dy: v, dv: x * y };
    const k2 = { dy: v + (h * k1.dv) / 2, dv: (x + h / 2) * (y + (h * k1.dy) / 2) };
    const k3 = { dy: v + (h * k2.dv) / 2, dv: (x + h / 2) * (y + (h * k2.dy) / 2) };
    const k4 = { dy: v + h * k3.dv, dv: (x + h) * (y + h * k3.dy) };
    y += (h / 6) * (k1.dy + 2 * k2.dy + 2 * k3.dy + k4.dy);
    v += (h / 6) * (k1.dv + 2 * k2.dv + 2 * k3.dv + k4.dv);
    x += h;
  }
  return [...backward.reverse(), ...forward];
}

export function CoefficientFactory({ active }: SceneProps) {
  const [a0, setA0] = useState(1);
  const [a1, setA1] = useState(0.35);
  const [terms, setTerms] = useState(8);
  const coeffs = useMemo(() => coefficients(a0, a1, 18), [a0, a1]);
  const partial = useMemo<Pt[]>(
    () =>
      Array.from({ length: 220 }, (_, index) => {
        const x = xRange[0] + ((xRange[1] - xRange[0]) * index) / 219;
        return { x, y: seriesValue(x, coeffs, terms) };
      }),
    [coeffs, terms],
  );
  const ground = useMemo<Pt[]>(() => rk4Ground(a0, a1), [a0, a1]);

  const draw = useCallback(
    (ctx: CanvasRenderingContext2D) => {
      clear(ctx);
      const w = ctx.canvas.clientWidth;
      const h = ctx.canvas.clientHeight;
      const narrow = w < 700;
      const shelf: Panel = narrow ? { x: 24, y: 42, w: w - 48, h: 188 } : { x: 28, y: 52, w: w * 0.36, h: h - 104 };
      const graph: Panel = narrow ? { x: 24, y: 266, w: w - 48, h: h - 294 } : { x: w * 0.48, y: 52, w: w * 0.47, h: h - 104 };
      drawPanel(ctx, shelf, "coefficient factory");
      ctx.save();
      ctx.font = "12px var(--font-mono)";
      ctx.fillStyle = sceneColors.yellow;
      if (shelf.w < 270) {
        ctx.fillText("a_{n+2}=a_{n-1}", shelf.x + 12, shelf.y + 28);
        ctx.fillText("/((n+2)(n+1))", shelf.x + 12, shelf.y + 46);
      } else {
        ctx.fillText("a_{n+2} = a_{n-1} / ((n+2)(n+1))", shelf.x + 12, shelf.y + 34);
      }
      coeffs.slice(0, terms).forEach((coef, index) => {
        const col = index % 3;
        const row = Math.floor(index / 3);
        const x = shelf.x + 16 + col * (shelf.w / 3);
        const y = shelf.y + 72 + row * 36;
        ctx.fillStyle = index === terms - 1 && active ? sceneColors.yellow : sceneColors.blue;
        ctx.fillRect(x, y, shelf.w / 3 - 16, 25);
        ctx.fillStyle = sceneColors.black;
        ctx.fillText(`a${index}=${coef.toFixed(2)}`, x + 6, y + 17);
      });
      ctx.restore();
      drawPanel(ctx, graph, "partial sum vs RK4 truth");
      drawAxes(ctx, graph, xRange, yRange);
      drawCurve(ctx, graph, ground, xRange, yRange, sceneColors.grey, 2, [7, 7]);
      drawCurve(ctx, graph, partial, xRange, yRange, sceneColors.blue, 3.2);
    },
    [active, coeffs, ground, partial, terms],
  );
  const ref = useScene(draw, [draw]);

  return (
    <div className="grid gap-3 p-3">
      <canvas ref={ref} className="h-[390px] w-full bg-[var(--bg-scene)]" aria-label="Series coefficient recurrence factory" />
      <div className="grid gap-3 sm:grid-cols-3">
        <Slider label="a_0" value={a0} min={-1.5} max={1.5} step={0.05} formatValue={(value) => value.toFixed(2)} onChange={setA0} />
        <Slider label="a_1" value={a1} min={-1.5} max={1.5} step={0.05} formatValue={(value) => value.toFixed(2)} onChange={setA1} />
        <Slider label="terms" value={terms} min={3} max={16} step={1} formatValue={(value) => value.toFixed(0)} onChange={setTerms} />
      </div>
    </div>
  );
}
