"use client";

import { useCallback, useRef, useState } from "react";
import { angleArc, arrow, dashedLine, dot } from "@/lib/engine/draw";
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

export function DotProjection() {
  const [a, setA] = useState({ x: 2.4, y: 1.2 });
  const [b, setB] = useState({ x: 1.3, y: 2.4 });
  const drag = useRef<DragTarget>(null);

  const draw = useCallback(
    (ctx: CanvasRenderingContext2D, space: CoordinateSpace, time: number) => {
      drawSceneBase(ctx, space);
      const bLenSq = b.x * b.x + b.y * b.y;
      const dotValue = a.x * b.x + a.y * b.y;
      const projScale = dotValue / bLenSq;
      const proj = { x: b.x * projScale, y: b.y * projScale };
      const cos = dotValue / (Math.hypot(a.x, a.y) * Math.hypot(b.x, b.y));
      const theta = Math.acos(Math.max(-1, Math.min(1, cos)));

      dashedLine(ctx, space, a, proj, { color: sceneColors.grey, alpha: 0.75, width: 2 });
      arrow(ctx, space, { x: 0, y: 0 }, proj, { color: sceneColors.green, width: 6, alpha: 0.9 });
      drawVector(ctx, space, b, sceneColors.grey, 3);
      drawVector(ctx, space, a, sceneColors.blue, 4);
      angleArc(ctx, space, { x: 0, y: 0 }, 0.7, Math.atan2(a.y, a.x), Math.atan2(b.y, b.x), { color: sceneColors.yellow, width: 3 });
      dot(ctx, space, proj, 0.08, sceneColors.green);

      if (Math.abs(dotValue) < 0.18) {
        const p = space.toPx({ x: 0, y: 0 });
        ctx.globalAlpha = 0.35 + 0.25 * Math.sin(time * 10);
        ctx.strokeStyle = sceneColors.yellow;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(p.x, p.y, space.scalePx(0.95), 0, Math.PI * 2);
        ctx.stroke();
        ctx.globalAlpha = 1;
      }

      drawReadout(ctx, [`a·b = ${dotValue.toFixed(3)}`, `cosθ = ${cos.toFixed(3)}`, `θ = ${((theta * 180) / Math.PI).toFixed(1)}°`]);
    },
    [a, b],
  );
  const ref = useScene(draw, [draw]);

  return (
    <canvas
      ref={ref}
      className="h-[360px] w-full touch-none bg-[var(--bg-scene)]"
      aria-label="Dot product projection scene"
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
