"use client";

import { useCallback, useRef, useState } from "react";
import { dot } from "@/lib/engine/draw";
import { useScene } from "@/lib/engine/scene";
import type { CoordinateSpace } from "@/lib/engine/space";
import { drawReadout, drawSceneBase, drawVector, pointFromPointer, sceneColors } from "../shared/canvas";

type DragTarget = "a" | "b" | null;

function clampVector(p: { x: number; y: number }) {
  const len = Math.hypot(p.x, p.y);
  if (len < 0.35) return { x: 0.35, y: 0 };
  if (len > 3.4) return { x: (p.x / len) * 3.4, y: (p.y / len) * 3.4 };
  return p;
}

export function CrossArea() {
  const [a, setA] = useState({ x: 2.5, y: 0.8 });
  const [b, setB] = useState({ x: 0.9, y: 2.2 });
  const drag = useRef<DragTarget>(null);

  const draw = useCallback(
    (ctx: CanvasRenderingContext2D, space: CoordinateSpace) => {
      drawSceneBase(ctx, space);
      const cross = a.x * b.y - a.y * b.x;
      const area = Math.abs(cross);
      const points = [{ x: 0, y: 0 }, a, { x: a.x + b.x, y: a.y + b.y }, b].map((p) => space.toPx(p));

      ctx.fillStyle = sceneColors.green;
      ctx.globalAlpha = 0.24;
      ctx.beginPath();
      ctx.moveTo(points[0].x, points[0].y);
      points.slice(1).forEach((p) => ctx.lineTo(p.x, p.y));
      ctx.closePath();
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.strokeStyle = sceneColors.green;
      ctx.lineWidth = 3;
      ctx.stroke();

      drawVector(ctx, space, a, sceneColors.blue, 4);
      drawVector(ctx, space, b, sceneColors.yellow, 4);
      dot(ctx, space, { x: a.x + b.x, y: a.y + b.y }, 0.07, sceneColors.green);

      const barX = ctx.canvas.clientWidth - 42;
      const barH = Math.min(220, area * 28);
      ctx.strokeStyle = sceneColors.grey;
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.moveTo(barX, ctx.canvas.clientHeight - 42);
      ctx.lineTo(barX, ctx.canvas.clientHeight - 262);
      ctx.stroke();
      ctx.strokeStyle = sceneColors.green;
      ctx.beginPath();
      ctx.moveTo(barX, ctx.canvas.clientHeight - 42);
      ctx.lineTo(barX, ctx.canvas.clientHeight - 42 - barH);
      ctx.stroke();

      ctx.font = "24px var(--font-mono)";
      ctx.fillStyle = cross >= 0 ? sceneColors.blue : sceneColors.red;
      ctx.fillText(cross >= 0 ? "⊙" : "⊗", ctx.canvas.clientWidth - 82, 34);
      drawReadout(ctx, [`|a×b| = ${area.toFixed(3)}`, `orientation = ${cross >= 0 ? "out" : "in"}`, `parallel makes area 0`]);
    },
    [a, b],
  );
  const ref = useScene(draw, [draw]);

  return (
    <canvas
      ref={ref}
      className="h-[360px] w-full touch-none bg-[var(--bg-scene)]"
      aria-label="Cross product area scene"
      onPointerDown={(event) => {
        const p = pointFromPointer(event.currentTarget, event);
        drag.current = Math.hypot(p.x - a.x, p.y - a.y) < Math.hypot(p.x - b.x, p.y - b.y) ? "a" : "b";
        event.currentTarget.setPointerCapture(event.pointerId);
      }}
      onPointerMove={(event) => {
        if (!drag.current || event.buttons !== 1) return;
        const next = clampVector(pointFromPointer(event.currentTarget, event));
        if (drag.current === "a") setA(next);
        else setB(next);
      }}
      onPointerUp={() => {
        drag.current = null;
      }}
    />
  );
}
