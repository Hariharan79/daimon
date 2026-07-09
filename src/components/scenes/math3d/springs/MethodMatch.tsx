"use client";

import { useCallback, useMemo, useState } from "react";
import { Slider } from "@/components/ui/Slider";
import type { SceneProps } from "@/content/types";
import { useScene } from "@/lib/engine/scene";
import { clear, drawAxes, drawCurve, drawPanel, drawReadout, sceneColors, type Panel, type Pt } from "../shared/canvas";
import { sampleFunction } from "../shared/ode";

const tRange: [number, number] = [0, 10];
const yRange: [number, number] = [-1.8, 1.8];

function particular(t: number, omega: number): number {
  const denom = 4 - omega * omega;
  if (Math.abs(denom) < 0.08) return 0.25 * t * Math.sin(2 * t);
  return Math.cos(omega * t) / denom;
}

function drawRecipe(ctx: CanvasRenderingContext2D, panel: Panel, title: string, lines: string[], selected: number): void {
  drawPanel(ctx, panel, title);
  ctx.save();
  ctx.font = "12px var(--font-mono)";
  lines.forEach((line, index) => {
    ctx.fillStyle = index === selected ? sceneColors.yellow : sceneColors.white;
    ctx.globalAlpha = index === selected ? 1 : 0.72;
    ctx.fillText(line, panel.x + 12, panel.y + 28 + index * 28);
  });
  ctx.restore();
}

export function MethodMatch({ active }: SceneProps) {
  const [omega, setOmega] = useState(1.3);
  const curve = useMemo<Pt[]>(() => sampleFunction((t) => particular(t, omega), tRange, 260), [omega]);
  const selected = Math.abs(omega - 2) < 0.08 ? 2 : 1;

  const draw = useCallback(
    (ctx: CanvasRenderingContext2D) => {
      clear(ctx);
      const w = ctx.canvas.clientWidth;
      const h = ctx.canvas.clientHeight;
      const left: Panel = { x: 28, y: 54, w: w * 0.28, h: h * 0.48 };
      const mid: Panel = { x: w * 0.38, y: 54, w: w * 0.28, h: h * 0.48 };
      const graph: Panel = { x: w * 0.08, y: h * 0.67, w: w * 0.84, h: h * 0.24 };
      drawRecipe(ctx, left, "undetermined coefficients", ["forcing: cos(ωt)", "try A cos(ωt)", "if collision: t(A sin(ωt))", "solve for A"], selected);
      drawRecipe(ctx, mid, "variation of parameters", ["start with y₁,y₂", "let constants move", "solve u₁′, u₂′", "same y_p emerges"], active ? 2 : 0);
      drawPanel(ctx, graph, "both paths land here");
      drawAxes(ctx, graph, tRange, yRange);
      drawCurve(ctx, graph, curve, tRange, yRange, sceneColors.blue, 3.2);
      drawReadout(ctx, [
        `ω = ${omega.toFixed(3)}`,
        Math.abs(omega - 2) < 0.08 ? "guess collides: add t" : "closed family guess works",
        "y'' + 4y = cos(ωt)",
      ]);
    },
    [active, curve, omega, selected],
  );
  const ref = useScene(draw, [draw]);

  return (
    <div className="grid gap-3 p-3">
      <canvas ref={ref} className="h-[360px] w-full bg-[var(--bg-scene)]" aria-label="Undetermined coefficients and variation of parameters comparison" />
      <Slider label="\omega" value={omega} min={0.4} max={3.2} step={0.01} formatValue={(value) => value.toFixed(2)} onChange={setOmega} />
    </div>
  );
}
