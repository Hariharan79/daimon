"use client";

import { useCallback, useRef, useState } from "react";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { arrow, dot, label, parametricCurve } from "@/lib/engine/draw";
import { useScene } from "@/lib/engine/scene";
import type { CoordinateSpace } from "@/lib/engine/space";
import type { SceneProps } from "@/content/types";
import { numericGradient, normalize, type ScalarField } from "@/lib/math/gradient";
import { drawContours, drawReadout, drawSceneBase, pointFromPointer, sceneColors } from "../shared/canvas";
import { drawStripChart } from "../shared/vector-draw";

type Preset = "product" | "distance";
type Constraint = "circle" | "ellipse";

const presetOptions: Array<{ label: string; value: Preset }> = [
  { label: "x·y", value: "product" },
  { label: "Distance", value: "distance" },
];
const constraintOptions: Array<{ label: string; value: Constraint }> = [
  { label: "Circle", value: "circle" },
  { label: "Ellipse", value: "ellipse" },
];

function axesFor(constraint: Constraint): { a: number; b: number } {
  return constraint === "circle" ? { a: 2.25, b: 2.25 } : { a: 2.75, b: 1.65 };
}

function pointOnConstraint(theta: number, constraint: Constraint) {
  const { a, b } = axesFor(constraint);
  return { x: a * Math.cos(theta), y: b * Math.sin(theta) };
}

function projectToConstraint(p: { x: number; y: number }, constraint: Constraint): number {
  const { a, b } = axesFor(constraint);
  return Math.atan2(p.y / b, p.x / a);
}

function fieldFor(preset: Preset): ScalarField {
  if (preset === "distance") return (x, y) => -((x - 1.15) ** 2 + (y - 0.65) ** 2);
  return (x, y) => x * y;
}

function levelsFor(preset: Preset): number[] {
  if (preset === "distance") return [-10, -7, -5, -3.5, -2.2, -1.2, -0.55, -0.18];
  return [-4, -2.5, -1.5, -0.7, 0, 0.7, 1.5, 2.5, 4];
}

function drawConstraint(ctx: CanvasRenderingContext2D, space: CoordinateSpace, constraint: Constraint, color = sceneColors.blue): void {
  parametricCurve(ctx, space, (t) => pointOnConstraint(t, constraint), [0, Math.PI * 2], { color, width: 4, samples: 240 });
}

function tangentScore(gf: { x: number; y: number }, gg: { x: number; y: number }): number {
  const a = normalize(gf);
  const b = normalize(gg);
  return Math.abs(a.x * b.y - a.y * b.x);
}

export function LagrangeExplorer({ active }: SceneProps) {
  const [preset, setPreset] = useState<Preset>("product");
  const [constraint, setConstraint] = useState<Constraint>("circle");
  const [theta, setTheta] = useState(Math.PI / 5);
  const dragging = useRef(false);

  const draw = useCallback(
    (ctx: CanvasRenderingContext2D, space: CoordinateSpace, time: number) => {
      const f = fieldFor(preset);
      const p = pointOnConstraint(theta, constraint);
      const { a, b } = axesFor(constraint);
      const gf = numericGradient(f, p.x, p.y);
      const gg = { x: (2 * p.x) / (a * a), y: (2 * p.y) / (b * b) };
      const fu = normalize(gf);
      const gu = normalize(gg);
      const score = tangentScore(gf, gg);
      const aligned = score < 0.06;
      const values = Array.from({ length: 180 }, (_, i) => {
        const q = pointOnConstraint((Math.PI * 2 * i) / 179, constraint);
        return f(q.x, q.y);
      });

      drawSceneBase(ctx, space, 0.5);
      drawContours(ctx, space, f, levelsFor(preset), 3.65, 54);
      drawContours(ctx, space, f, [f(p.x, p.y)], 3.65, 58);
      drawConstraint(ctx, space, constraint);

      if (aligned && active) {
        const px = space.toPx(p);
        ctx.globalAlpha = 0.28 + 0.22 * Math.sin(time * 9) ** 2;
        ctx.fillStyle = sceneColors.yellow;
        ctx.beginPath();
        ctx.arc(px.x, px.y, space.scalePx(0.42), 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
        label(ctx, space, "∇f = λ∇g", { x: p.x + 0.28, y: p.y + 0.42 }, sceneColors.yellow);
      }

      dot(ctx, space, p, 0.1, sceneColors.yellow);
      arrow(ctx, space, p, { x: p.x + fu.x * 0.82, y: p.y + fu.y * 0.82 }, { color: sceneColors.green, width: 4 });
      arrow(ctx, space, p, { x: p.x + gu.x * 0.82, y: p.y + gu.y * 0.82 }, { color: sceneColors.blue, width: 4 });

      const chartW = Math.min(230, ctx.canvas.clientWidth - 32);
      const chartY = ctx.canvas.clientHeight - 96;
      drawStripChart(ctx, 16, chartY, chartW, 70, values, (theta / (Math.PI * 2)) * (values.length - 1));
      ctx.font = "12px var(--font-mono)";
      ctx.fillStyle = sceneColors.grey;
      ctx.fillText("f along g=c", 22, chartY + 8);
      drawReadout(ctx, [`f = ${f(p.x, p.y).toFixed(3)}`, `parallel error = ${score.toFixed(3)}`, aligned ? "tangent kiss" : "level curve crosses"]);
    },
    [active, constraint, preset, theta],
  );
  const ref = useScene(draw, [draw]);

  return (
    <div className="grid gap-3 p-3">
      <canvas
        ref={ref}
        className="h-[380px] w-full touch-none bg-[var(--bg-scene)]"
        aria-label="Lagrange multiplier contour and constraint explorer"
        onPointerDown={(event) => {
          dragging.current = true;
          event.currentTarget.setPointerCapture(event.pointerId);
          setTheta(projectToConstraint(pointFromPointer(event.currentTarget, event), constraint));
        }}
        onPointerMove={(event) => {
          if (!dragging.current || event.buttons !== 1) return;
          setTheta(projectToConstraint(pointFromPointer(event.currentTarget, event), constraint));
        }}
        onPointerUp={() => {
          dragging.current = false;
        }}
      />
      <div className="grid gap-3 sm:grid-cols-2">
        <SegmentedControl label="Contours" value={preset} options={presetOptions} onChange={setPreset} />
        <SegmentedControl label="Constraint" value={constraint} options={constraintOptions} onChange={setConstraint} />
      </div>
    </div>
  );
}

