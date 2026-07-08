"use client";

import { useCallback, useMemo, useState } from "react";
import type { SceneProps } from "@/content/types";
import { useScene } from "@/lib/engine/scene";
import { clear, drawAxes, drawCurve, drawPanel, drawReadout, sceneColors, type Panel, type Pt } from "../shared/canvas";
import { sampleFunction } from "../shared/ode";

const tRange: [number, number] = [0, 9];
const yRange: [number, number] = [-1.2, 1.2];

function solution(t: number): number {
  return t < 2 ? 0 : Math.sin(t - 2);
}

function drawBox(ctx: CanvasRenderingContext2D, panel: Panel, title: string, lines: string[], hot: boolean): void {
  drawPanel(ctx, panel, title);
  ctx.save();
  ctx.font = "13px var(--font-mono)";
  lines.forEach((line, index) => {
    ctx.fillStyle = hot && index === 1 ? sceneColors.yellow : sceneColors.white;
    ctx.fillText(line, panel.x + 14, panel.y + 34 + index * 28);
  });
  ctx.restore();
}

export function PipelineSolver({ active }: SceneProps) {
  const [step, setStep] = useState(0);
  const curve = useMemo<Pt[]>(() => sampleFunction(solution, tRange, 260), []);

  const draw = useCallback(
    (ctx: CanvasRenderingContext2D) => {
      clear(ctx);
      const w = ctx.canvas.clientWidth;
      const h = ctx.canvas.clientHeight;
      const panels: Panel[] = [
        { x: 26, y: 54, w: w * 0.27, h: h * 0.42 },
        { x: w * 0.365, y: 54, w: w * 0.27, h: h * 0.42 },
        { x: w * 0.705, y: 54, w: w * 0.25, h: h * 0.42 },
      ];
      const graph: Panel = { x: 38, y: h * 0.66, w: w * 0.86, h: h * 0.24 };
      drawBox(ctx, panels[0], "1 transform", ["x″ + x = δ(t-2)", "s²X + X = e^{-2s}", "IC terms vanish"], step === 0);
      drawBox(ctx, panels[1], "2 solve algebra", ["(s²+1)X=e^{-2s}", "X=e^{-2s}/(s²+1)", "shift is now visible"], step === 1);
      drawBox(ctx, panels[2], "3 invert", ["1/(s²+1) ↔ sin(t)", "e^{-2s} shifts by 2", "x=u(t-2)sin(t-2)"], step === 2);
      drawPanel(ctx, graph, "solution graph");
      drawAxes(ctx, graph, tRange, yRange);
      drawCurve(ctx, graph, curve.slice(0, step < 2 && active ? 80 : curve.length), tRange, yRange, sceneColors.blue, 3.2);
      drawReadout(ctx, [`step ${step + 1} of 3`, "initial conditions travel inside the transform"]);
    },
    [active, curve, step],
  );
  const ref = useScene(draw, [draw]);

  return (
    <div className="grid gap-3 p-3">
      <canvas ref={ref} className="h-[370px] w-full bg-[var(--bg-scene)]" aria-label="Laplace IVP pipeline solver" />
      <div className="flex gap-2">
        {[0, 1, 2].map((index) => (
          <button key={index} type="button" className={`rounded-md px-3 py-2 text-sm ${step === index ? "bg-[var(--accent)] text-[var(--bg-page)]" : "border border-[var(--border)] text-[var(--text)]"}`} onClick={() => setStep(index)}>
            step {index + 1}
          </button>
        ))}
      </div>
    </div>
  );
}
