"use client";

import { useCallback, useMemo, useState } from "react";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { dot } from "@/lib/engine/draw";
import { useScene } from "@/lib/engine/scene";
import type { CoordinateSpace } from "@/lib/engine/space";
import { drawReadout, drawSceneBase, sceneColors } from "../shared/canvas";
import { drawPath, drawPotentialContours, drawQuiver, drawStripChart } from "../shared/vector-draw";
import { fieldFor, gradientField, gradientPotential, integrateWork, samplePath, type VectorField } from "../shared/vector-field";

type Mode = "gradient" | "vortex";

const options: Array<{ label: string; value: Mode }> = [
  { label: "Gradient", value: "gradient" },
  { label: "Vortex", value: "vortex" },
];
const a = { x: -2.35, y: -0.95 };
const b = { x: 2.25, y: 1.05 };

const paths = [
  (t: number) => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t }),
  (t: number) => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t + 1.35 * Math.sin(Math.PI * t) }),
  (t: number) => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t + 0.7 * Math.sin(5 * Math.PI * t) - 0.45 * Math.sin(2 * Math.PI * t) }),
];

export function PathIndependence() {
  const [mode, setMode] = useState<Mode>("gradient");
  const samples = useMemo(() => paths.map((path) => samplePath(path, 180)), []);
  const draw = useCallback(
    (ctx: CanvasRenderingContext2D, space: CoordinateSpace) => {
      const field: VectorField = mode === "gradient" ? gradientField : fieldFor("vortex");
      const exact = gradientPotential(b.x, b.y) - gradientPotential(a.x, a.y);
      const values = mode === "gradient" ? samples.map(() => exact) : samples.map((points) => integrateWork(field, points));
      const loop = mode === "gradient" ? 0 : integrateWork(field, samplePath((t) => ({ x: 1.35 * Math.cos(Math.PI * 2 * t), y: 1.35 * Math.sin(Math.PI * 2 * t) }), 220));

      drawSceneBase(ctx, space, 0.5);
      if (mode === "gradient") drawPotentialContours(ctx, space, gradientPotential);
      drawQuiver(ctx, space, field, 12);
      samples.forEach((points, index) => drawPath(ctx, space, points, [sceneColors.blue, sceneColors.green, sceneColors.yellow][index], 3));
      dot(ctx, space, a, 0.09, sceneColors.white);
      dot(ctx, space, b, 0.09, sceneColors.white);
      drawStripChart(ctx, 16, ctx.canvas.clientHeight - 82, Math.min(250, ctx.canvas.clientWidth - 32), 58, values);
      drawReadout(ctx, [`path 1 = ${values[0].toFixed(3)}`, `path 2 = ${values[1].toFixed(3)}`, `path 3 = ${values[2].toFixed(3)}`, `closed loop = ${loop.toFixed(3)}`]);
    },
    [mode, samples],
  );
  const ref = useScene(draw, [draw]);

  return (
    <div className="grid gap-3 p-3">
      <canvas ref={ref} className="h-[350px] w-full bg-[var(--bg-scene)]" aria-label="Path independence comparison" />
      <SegmentedControl label="Field" value={mode} options={options} onChange={setMode} />
    </div>
  );
}
