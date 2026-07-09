"use client";

import { useCallback, useState } from "react";
import { Slider } from "@/components/ui/Slider";
import { angleArc, dot } from "@/lib/engine/draw";
import { useScene } from "@/lib/engine/scene";
import type { CoordinateSpace } from "@/lib/engine/space";
import type { SceneProps } from "@/content/types";
import { useSettingsStore } from "@/state/settings";
import { drawReadout, drawSceneBase, pointFromPointer, sceneColors } from "../shared/canvas";

export function PolarWedge({ active }: SceneProps) {
  const [radius, setRadius] = useState(1.8);
  const reduced = useSettingsStore((state) => state.effectiveReducedMotion());
  const theta = 0.72;
  const dTheta = 0.42;
  const dr = 0.45;

  const draw = useCallback(
    (ctx: CanvasRenderingContext2D, space: CoordinateSpace, time: number) => {
      const pulse = active && !reduced ? 0.12 * Math.sin(time * 2) : 0;
      drawSceneBase(ctx, space, 0.5);
      for (let r = 0.7; r < 3.8; r += 0.7) {
        angleArc(ctx, space, { x: 0, y: 0 }, r, 0, Math.PI * 2, { color: sceneColors.greyDim, alpha: 0.28, width: 1 });
      }
      for (let a = 0; a < Math.PI * 2; a += Math.PI / 8) {
        const end = { x: 3.8 * Math.cos(a), y: 3.8 * Math.sin(a) };
        ctx.strokeStyle = sceneColors.greyDim;
        ctx.globalAlpha = 0.18;
        ctx.lineWidth = 1;
        ctx.beginPath();
        const p = space.toPx({ x: 0, y: 0 });
        const q = space.toPx(end);
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(q.x, q.y);
        ctx.stroke();
      }

      const r0 = radius;
      const r1 = radius + dr + pulse;
      ctx.fillStyle = sceneColors.blue;
      ctx.globalAlpha = 0.24;
      ctx.beginPath();
      const start = space.toPx({ x: r0 * Math.cos(theta), y: r0 * Math.sin(theta) });
      ctx.moveTo(start.x, start.y);
      for (let i = 0; i <= 36; i += 1) {
        const a = theta + dTheta * (i / 36);
        const p = space.toPx({ x: r1 * Math.cos(a), y: r1 * Math.sin(a) });
        ctx.lineTo(p.x, p.y);
      }
      for (let i = 36; i >= 0; i -= 1) {
        const a = theta + dTheta * (i / 36);
        const p = space.toPx({ x: r0 * Math.cos(a), y: r0 * Math.sin(a) });
        ctx.lineTo(p.x, p.y);
      }
      ctx.closePath();
      ctx.fill();
      ctx.globalAlpha = 1;

      dot(ctx, space, { x: r0 * Math.cos(theta + dTheta), y: r0 * Math.sin(theta + dTheta) }, 0.08, sceneColors.yellow);
      ctx.fillStyle = sceneColors.white;
      ctx.font = "14px var(--font-mono)";
      ctx.fillText("dr", space.toPx({ x: r1 * Math.cos(theta + dTheta) + 0.18, y: r1 * Math.sin(theta + dTheta) }).x, space.toPx({ x: 0, y: r1 * Math.sin(theta + dTheta) }).y);
      ctx.fillText("r dθ", space.toPx({ x: (r0 + 0.25) * Math.cos(theta + dTheta / 2), y: (r0 + 0.25) * Math.sin(theta + dTheta / 2) }).x, space.toPx({ x: 0, y: (r0 + 0.25) * Math.sin(theta + dTheta / 2) }).y);
      drawReadout(ctx, [`r = ${radius.toFixed(3)}`, `dr = ${dr.toFixed(3)}`, `area ≈ ${(radius * dr * dTheta).toFixed(3)}`]);
    },
    [active, radius, reduced],
  );
  const ref = useScene(draw, [draw]);

  return (
    <div className="grid gap-3 p-3">
      <canvas
        ref={ref}
        className="h-[330px] w-full touch-none bg-[var(--bg-scene)]"
        aria-label="Polar wedge area cell"
        onPointerMove={(event) => {
          if (event.buttons !== 1 || !event.currentTarget.hasPointerCapture(event.pointerId)) return;
          const p = pointFromPointer(event.currentTarget, event);
          setRadius(Math.min(3, Math.max(0.7, Math.hypot(p.x, p.y))));
        }}
        onPointerDown={(event) => {
          event.currentTarget.setPointerCapture(event.pointerId);
          const p = pointFromPointer(event.currentTarget, event);
          setRadius(Math.min(3, Math.max(0.7, Math.hypot(p.x, p.y))));
        }}
      />
      <Slider label="Drag r" value={radius} min={0.7} max={3} step={0.01} formatValue={(value) => value.toFixed(2)} onChange={setRadius} />
    </div>
  );
}
