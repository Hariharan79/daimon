"use client";

import { useCallback, useState } from "react";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { useScene } from "@/lib/engine/scene";
import {
  clear,
  curveColors,
  drawAxes,
  drawCurve,
  drawDot,
  drawPanel,
  drawReadout,
  drawSlopeField,
  panelPoint,
  sceneColors,
  type Panel,
} from "../shared/canvas";
import { sampleFunction, traceSlopeSolution } from "../shared/ode";

type Mode = "sqrt" | "linear";

const options: Array<{ label: string; value: Mode }> = [
  { label: "y'=√y", value: "sqrt" },
  { label: "y'=y", value: "linear" },
];
const xRange: [number, number] = [-1.2, 4.5];
const yRange: [number, number] = [-0.8, 3.2];

function delayedCurve(delay: number) {
  return sampleFunction((x) => (x <= delay ? 0 : ((x - delay) / 2) ** 2), xRange, 180);
}

export function UniquenessBreaks() {
  const [mode, setMode] = useState<Mode>("sqrt");
  const draw = useCallback(
    (ctx: CanvasRenderingContext2D) => {
      clear(ctx);
      const panel: Panel = { x: 40, y: 46, w: ctx.canvas.clientWidth - 80, h: ctx.canvas.clientHeight - 94 };
      drawPanel(ctx, panel, "same initial point, different futures?");
      drawAxes(ctx, panel, xRange, yRange);
      if (mode === "sqrt") {
        const f = (_x: number, y: number) => (y <= 0 ? 0 : Math.sqrt(y));
        drawSlopeField(ctx, panel, f, xRange, yRange, 17);
        [0, 0.65, 1.4, 2.15].forEach((delay, index) => {
          drawCurve(ctx, panel, delayedCurve(delay), xRange, yRange, curveColors[index], 3);
        });
        drawReadout(ctx, ["y' = √y", "all pass through (0,0)", "determinism fails here"]);
      } else {
        const f = (_x: number, y: number) => y;
        drawSlopeField(ctx, panel, f, xRange, yRange, 17);
        [-0.55, 0, 0.45, 0.85].forEach((y0, index) => {
          const curve = traceSlopeSolution(f, { x: 0, y: y0 }, xRange, yRange, 0.035);
          drawCurve(ctx, panel, curve, xRange, yRange, curveColors[index], 3);
        });
        drawReadout(ctx, ["y' = y", "one initial point, one curve", "crossing would mean two futures"]);
      }
      drawDot(ctx, panelPoint(panel, 0, 0, xRange, yRange), 7, mode === "sqrt" ? sceneColors.yellow : sceneColors.green);
    },
    [mode],
  );
  const ref = useScene(draw, [draw]);

  return (
    <div className="grid gap-3 p-3">
      <canvas ref={ref} className="h-[340px] w-full bg-[var(--bg-scene)]" aria-label="Existence and uniqueness comparison" />
      <SegmentedControl label="Rule" value={mode} options={options} onChange={setMode} />
    </div>
  );
}
