"use client";

import { useCallback, useMemo, useState } from "react";
import type { SceneProps } from "@/content/types";
import { useScene } from "@/lib/engine/scene";
import { clear, drawArrowPx, drawAxes, drawCurve, drawPanel, drawReadout, sceneColors, type Panel, type Pt } from "../shared/canvas";
import { sampleFunction } from "../shared/ode";

const tRange: [number, number] = [0, 6];
const yRange: [number, number] = [-1.4, 3.2];

const presets = [
  { name: "1", expr: "1/s", fn: () => 1 },
  { name: "e^{at}", expr: "1/(s-a)", fn: (t: number) => Math.exp(0.35 * t) },
  { name: "sin(ωt)", expr: "ω/(s²+ω²)", fn: (t: number) => Math.sin(2 * t) },
  { name: "t", expr: "1/s²", fn: (t: number) => t / 2 },
  { name: "u(t-a)", expr: "e^{-as}/s", fn: (t: number) => (t > 2 ? 1 : 0) },
  { name: "δ spike", expr: "e^{-as}", fn: (t: number) => (Math.abs(t - 2) < 0.08 ? 3 : 0) },
];

export function TwoWorlds({ active }: SceneProps) {
  const [selected, setSelected] = useState(2);
  const [dict, setDict] = useState<number[]>([0, 2]);
  const pair = presets[selected];
  const curve = useMemo<Pt[]>(() => sampleFunction(pair.fn, tRange, 240), [pair]);

  const choose = (index: number) => {
    setSelected(index);
    setDict((current) => (current.includes(index) ? current : [...current, index]));
  };

  const draw = useCallback(
    (ctx: CanvasRenderingContext2D) => {
      clear(ctx);
      const w = ctx.canvas.clientWidth;
      const h = ctx.canvas.clientHeight;
      const left: Panel = { x: 28, y: 54, w: w * 0.34, h: h * 0.5 };
      const right: Panel = { x: w * 0.62, y: 54, w: w * 0.32, h: h * 0.5 };
      const table: Panel = { x: 28, y: h * 0.68, w: w * 0.9, h: h * 0.23 };
      drawPanel(ctx, left, "t-domain graph");
      drawAxes(ctx, left, tRange, yRange);
      drawCurve(ctx, left, curve, tRange, yRange, sceneColors.blue, 3);
      drawPanel(ctx, right, "s-domain expression");
      ctx.save();
      ctx.font = "26px var(--font-mono)";
      ctx.fillStyle = sceneColors.yellow;
      ctx.fillText(pair.expr, right.x + 28, right.y + right.h * 0.5);
      drawArrowPx(ctx, { x: left.x + left.w + 24, y: left.y + left.h * 0.5 }, { x: right.x - 24, y: right.y + right.h * 0.5 }, sceneColors.yellow, active ? 4 : 2);
      drawPanel(ctx, table, "dictionary built so far");
      ctx.font = "13px var(--font-mono)";
      dict.slice(-6).forEach((index, row) => {
        const item = presets[index];
        ctx.fillStyle = index === selected ? sceneColors.yellow : sceneColors.white;
        ctx.fillText(`L{ ${item.name} } = ${item.expr}`, table.x + 16, table.y + 30 + row * 24);
      });
      ctx.restore();
      drawReadout(ctx, ["Laplace changes the representation", "calculus in t becomes algebra in s"]);
    },
    [active, curve, dict, pair, selected],
  );
  const ref = useScene(draw, [draw]);

  return (
    <div className="grid gap-3 p-3">
      <canvas ref={ref} className="h-[390px] w-full bg-[var(--bg-scene)]" aria-label="Laplace transform two worlds dictionary" />
      <div className="flex flex-wrap gap-2">
        {presets.map((item, index) => (
          <button key={item.name} type="button" className="rounded-md border border-[var(--border)] px-3 py-2 text-sm text-[var(--text)]" onClick={() => choose(index)}>
            {item.name}
          </button>
        ))}
      </div>
    </div>
  );
}
