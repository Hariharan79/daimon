"use client";

import { useCallback, useState } from "react";
import { Slider } from "@/components/ui/Slider";
import { arrow, dot } from "@/lib/engine/draw";
import { useScene } from "@/lib/engine/scene";
import type { CoordinateSpace } from "@/lib/engine/space";
import { numericGradient } from "@/lib/math/gradient";
import { drawContours, drawReadout, drawSceneBase, pointFromPointer, sceneColors } from "../shared/canvas";

function f(x: number, y: number) {
  return 0.4 * Math.sin(x + y * 0.4) + 0.18 * x * x - 0.12 * y * y;
}

export function ZoomToFlat() {
  const [zoom, setZoom] = useState(1);
  const [point, setPoint] = useState({ x: 0.9, y: -0.6 });
  const grad = numericGradient(f, point.x, point.y);
  const local = useCallback(
    (x: number, y: number) => {
      const scale = zoom;
      return scale * (f(point.x + x / scale, point.y + y / scale) - f(point.x, point.y));
    },
    [point, zoom],
  );
  const tangent = useCallback((x: number, y: number) => grad.x * x + grad.y * y, [grad.x, grad.y]);

  const draw = useCallback(
    (ctx: CanvasRenderingContext2D, space: CoordinateSpace) => {
      drawSceneBase(ctx, space, 0.5);
      drawContours(ctx, space, local, [-2, -1.5, -1, -0.5, 0, 0.5, 1, 1.5, 2], 3.8, 48);
      if (zoom > 4) drawContours(ctx, space, tangent, [-2, -1, 0, 1, 2], 3.8, 26);
      dot(ctx, space, { x: 0, y: 0 }, 0.1, sceneColors.yellow);
      arrow(ctx, space, { x: 0, y: 0 }, { x: grad.x * 0.7, y: grad.y * 0.7 }, { color: sceneColors.blue, width: 4 });
      drawReadout(ctx, [`zoom = ${zoom.toFixed(1)}x`, `point = (${point.x.toFixed(2)}, ${point.y.toFixed(2)})`, `nearby contours straighten`]);
    },
    [grad.x, grad.y, local, point, tangent, zoom],
  );
  const ref = useScene(draw, [draw]);

  return (
    <div className="grid gap-3 p-3">
      <canvas
        ref={ref}
        className="h-[330px] w-full touch-none bg-[var(--bg-scene)]"
        aria-label="Contour zoom to local flatness"
        onPointerDown={(event) => {
          event.currentTarget.setPointerCapture(event.pointerId);
          setPoint(pointFromPointer(event.currentTarget, event));
        }}
        onPointerMove={(event) => {
          if (event.buttons === 1) setPoint(pointFromPointer(event.currentTarget, event));
        }}
      />
      <Slider label="Zoom" value={zoom} min={1} max={10} step={0.05} formatValue={(value) => `${value.toFixed(1)}x`} onChange={setZoom} />
    </div>
  );
}
