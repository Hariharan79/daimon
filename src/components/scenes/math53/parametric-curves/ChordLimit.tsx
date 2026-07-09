"use client";

import { useCallback, useMemo, useState } from "react";
import { Slider } from "@/components/ui/Slider";
import { dot } from "@/lib/engine/draw";
import { useScene } from "@/lib/engine/scene";
import type { CoordinateSpace } from "@/lib/engine/space";
import { drawReadout, drawSceneBase, sceneColors } from "../shared/canvas";

const trueLength = 4 * Math.PI;
const r = 2;

function point(t: number) {
  return { x: r * Math.cos(t), y: r * Math.sin(t) };
}

export function ChordLimit() {
  const [segments, setSegments] = useState(10);
  const polygonLength = useMemo(() => {
    let sum = 0;
    let prev = point(0);
    for (let i = 1; i <= segments; i += 1) {
      const next = point((Math.PI * 2 * i) / segments);
      sum += Math.hypot(next.x - prev.x, next.y - prev.y);
      prev = next;
    }
    return sum;
  }, [segments]);

  const draw = useCallback(
    (ctx: CanvasRenderingContext2D, space: CoordinateSpace) => {
      drawSceneBase(ctx, space);
      ctx.strokeStyle = sceneColors.grey;
      ctx.globalAlpha = 0.35;
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let i = 0; i <= 360; i += 1) {
        const p = space.toPx(point((Math.PI * 2 * i) / 360));
        if (i === 0) ctx.moveTo(p.x, p.y);
        else ctx.lineTo(p.x, p.y);
      }
      ctx.stroke();
      ctx.globalAlpha = 1;

      ctx.strokeStyle = sceneColors.blue;
      ctx.lineWidth = 3;
      ctx.beginPath();
      for (let i = 0; i <= segments; i += 1) {
        const p = space.toPx(point((Math.PI * 2 * i) / segments));
        if (i === 0) ctx.moveTo(p.x, p.y);
        else ctx.lineTo(p.x, p.y);
      }
      ctx.stroke();
      for (let i = 0; i < segments; i += 1) {
        dot(ctx, space, point((Math.PI * 2 * i) / segments), 0.045, sceneColors.yellow);
      }
      drawReadout(ctx, [`segments = ${segments}`, `polygon = ${polygonLength.toFixed(3)}`, `true = ${trueLength.toFixed(3)}`]);
    },
    [polygonLength, segments],
  );
  const ref = useScene(draw, [draw]);

  return (
    <div className="grid gap-3 p-3">
      <canvas ref={ref} className="h-[330px] w-full bg-[var(--bg-scene)]" aria-label="Arc length as chord limit" />
      <Slider label="Segment count" value={segments} min={4} max={96} step={1} formatValue={(value) => `${Math.round(value)}`} onChange={setSegments} />
    </div>
  );
}
