"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import { Slider } from "@/components/ui/Slider";
import { useScene } from "@/lib/engine/scene";
import {
  clear,
  drawAxes,
  drawCurve,
  drawDot,
  drawPanel,
  drawReadout,
  drawSlopeField,
  inPanel,
  panelPoint,
  pointFromPanel,
  pointerPos,
  sceneColors,
  type Panel,
  type Pt,
} from "../shared/canvas";
import { eulerSolution, sampleFunction } from "../shared/ode";

const xRange: [number, number] = [-1, 4.5];
const yRange: [number, number] = [-2.4, 4.2];
const slope = (x: number, y: number) => x - y;

function trueSolution(x: number, initial: Pt): number {
  return x - 1 + (initial.y - initial.x + 1) * Math.exp(-(x - initial.x));
}

export function EulerSteps() {
  const [h, setH] = useState(0.55);
  const [initial, setInitial] = useState<Pt>({ x: 0, y: 2 });
  const dragging = useRef(false);
  const exact = useMemo(() => sampleFunction((x) => trueSolution(x, initial), [initial.x, xRange[1]], 220), [initial]);
  const euler = useMemo(() => eulerSolution(slope, initial, xRange[1], h), [h, initial]);
  const endError = Math.abs((euler.at(-1)?.y ?? 0) - trueSolution(xRange[1], initial));

  const draw = useCallback(
    (ctx: CanvasRenderingContext2D) => {
      clear(ctx);
      const panel: Panel = { x: 40, y: 46, w: ctx.canvas.clientWidth - 80, h: ctx.canvas.clientHeight - 94 };
      drawPanel(ctx, panel, "Euler polygon vs true curve");
      drawAxes(ctx, panel, xRange, yRange);
      drawSlopeField(ctx, panel, slope, xRange, yRange, 15);
      drawCurve(ctx, panel, exact, xRange, yRange, sceneColors.blue, 3);
      drawCurve(ctx, panel, euler, xRange, yRange, sceneColors.yellow, 3);
      euler.forEach((p) => drawDot(ctx, panelPoint(panel, p.x, p.y, xRange, yRange), 3.5, sceneColors.yellow));
      drawDot(ctx, panelPoint(panel, initial.x, initial.y, xRange, yRange), 7, sceneColors.green);
      drawReadout(ctx, ["y' = x-y", `h = ${h.toFixed(2)}`, `endpoint error ≈ ${endError.toFixed(3)}`]);
    },
    [endError, euler, exact, h, initial],
  );
  const ref = useScene(draw, [draw]);

  return (
    <div className="grid gap-3 p-3">
      <canvas
        ref={ref}
        className="h-[360px] w-full touch-none bg-[var(--bg-scene)]"
        aria-label="Euler method step-size comparison"
        onPointerDown={(event) => {
          const panel = { x: 40, y: 46, w: event.currentTarget.clientWidth - 80, h: event.currentTarget.clientHeight - 94 };
          const px = pointerPos(event.currentTarget, event);
          if (!inPanel(panel, px)) return;
          dragging.current = true;
          event.currentTarget.setPointerCapture(event.pointerId);
          const p = pointFromPanel(panel, px, xRange, yRange);
          setInitial({ x: Math.max(xRange[0], Math.min(1.2, p.x)), y: Math.max(yRange[0], Math.min(yRange[1], p.y)) });
        }}
        onPointerMove={(event) => {
          if (!dragging.current || event.buttons !== 1) return;
          const panel = { x: 40, y: 46, w: event.currentTarget.clientWidth - 80, h: event.currentTarget.clientHeight - 94 };
          const p = pointFromPanel(panel, pointerPos(event.currentTarget, event), xRange, yRange);
          setInitial({ x: Math.max(xRange[0], Math.min(1.2, p.x)), y: Math.max(yRange[0], Math.min(yRange[1], p.y)) });
        }}
        onPointerUp={() => {
          dragging.current = false;
        }}
      />
      <Slider label="h" value={h} min={0.1} max={1} step={0.05} formatValue={(value) => value.toFixed(2)} onChange={setH} />
    </div>
  );
}
