"use client";

import { useCallback, useState } from "react";
import { Slider } from "@/components/ui/Slider";
import { useScene } from "@/lib/engine/scene";
import type { CoordinateSpace } from "@/lib/engine/space";
import { drawReadout, drawSceneBase, sceneColors } from "../shared/canvas";

function circle(ctx: CanvasRenderingContext2D, x: number, y: number, r: number): void {
  const radius = Math.max(0, r);
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.stroke();
}

export function PolarCells() {
  const [radius, setRadius] = useState(1.8);
  const draw = useCallback(
    (ctx: CanvasRenderingContext2D, space: CoordinateSpace) => {
      drawSceneBase(ctx, space, 0.5);
      const left = ctx.canvas.clientWidth * 0.28;
      const right = ctx.canvas.clientWidth * 0.72;
      const cy = ctx.canvas.clientHeight * 0.5;
      const px = 45;
      const rPx = Math.max(0, radius * px);
      const innerRPx = Math.max(0, rPx - 0.28 * px);

      ctx.strokeStyle = sceneColors.greyDim;
      ctx.lineWidth = 1;
      for (let x = -2; x <= 2; x += 0.4) {
        ctx.beginPath();
        ctx.moveTo(left + x * px, cy - 2 * px);
        ctx.lineTo(left + x * px, cy + 2 * px);
        ctx.moveTo(left - 2 * px, cy + x * px);
        ctx.lineTo(left + 2 * px, cy + x * px);
        ctx.stroke();
      }
      ctx.strokeStyle = sceneColors.blue;
      ctx.lineWidth = 3;
      circle(ctx, left, cy, 2 * px);

      ctx.strokeStyle = sceneColors.greyDim;
      ctx.lineWidth = 1.4;
      for (let r = 0.4; r <= 2.01; r += 0.4) circle(ctx, right, cy, r * px);
      for (let a = 0; a < Math.PI * 2; a += Math.PI / 10) {
        ctx.beginPath();
        ctx.moveTo(right, cy);
        ctx.lineTo(right + 2 * px * Math.cos(a), cy + 2 * px * Math.sin(a));
        ctx.stroke();
      }

      const theta0 = 0.35;
      const theta1 = 0.78;
      ctx.fillStyle = sceneColors.yellow;
      ctx.globalAlpha = 0.32;
      ctx.beginPath();
      ctx.arc(right, cy, rPx, theta0, theta1);
      ctx.arc(right, cy, innerRPx, theta1, theta0, true);
      ctx.closePath();
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.strokeStyle = sceneColors.yellow;
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.fillStyle = sceneColors.white;
      ctx.font = "13px var(--font-mono)";
      ctx.fillText("same Δr, same Δθ", right - 72, cy - 120);
      ctx.fillText("outer wedge has longer arc", right - 92, cy + 124);
      drawReadout(ctx, [`wedge arc ≈ r Δθ`, `r = ${radius.toFixed(2)}`, `cell area ≈ r dr dθ`]);
    },
    [radius],
  );
  const ref = useScene(draw, [draw]);

  return (
    <div className="grid gap-3 p-3">
      <canvas ref={ref} className="h-[330px] w-full bg-[var(--bg-scene)]" aria-label="Cartesian cells versus polar wedge cells" />
      <Slider label="r" value={radius} min={0.6} max={2} step={0.01} formatValue={(value) => value.toFixed(2)} onChange={setRadius} />
    </div>
  );
}
