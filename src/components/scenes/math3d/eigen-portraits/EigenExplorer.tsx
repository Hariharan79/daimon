"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import type { PointerEvent } from "react";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { Slider } from "@/components/ui/Slider";
import type { SceneProps } from "@/content/types";
import { useScene } from "@/lib/engine/scene";
import {
  clear,
  drawArrowPx,
  drawAxes,
  drawCurve,
  drawDot,
  drawPanel,
  drawReadout,
  inPanel,
  panelPoint,
  pointFromPanel,
  pointerPos,
  sceneColors,
  type Panel,
  type Pt,
} from "../shared/canvas";
import { complexToPoint, drawComplexPlane, pointToComplex } from "../shared/ComplexPlane";
import { clamp, classifyMatrix, eigenvalues, matrixVector, realEigenvector, traceMatrixTrajectory, type Matrix2 } from "../shared/systems";

const range: [number, number] = [-3.2, 3.2];
const rootRe: [number, number] = [-3, 3];
const rootIm: [number, number] = [-3, 3];
const presets: Record<string, Matrix2> = {
  node: { a: -1.2, b: 0.2, c: 0.1, d: -0.45 },
  saddle: { a: 1, b: 0.25, c: 0.2, d: -0.85 },
  spiral: { a: -0.25, b: -1.7, c: 1.25, d: -0.25 },
  center: { a: 0, b: -1.4, c: 1.4, d: 0 },
  degenerate: { a: -0.75, b: 1, c: 0, d: -0.75 },
};
const presetOptions = Object.entries(presets).map(([name, value]) => ({
  label: name[0].toUpperCase() + name.slice(1),
  value: name,
  matrix: value,
}));

function matrixPanels(w: number, h: number) {
  return {
    matrix: { x: 24, y: 54, w: w * 0.2, h: h - 108 },
    plane: { x: w * 0.27, y: 54, w: w * 0.23, h: h - 108 },
    phase: { x: w * 0.55, y: 54, w: w * 0.41, h: h - 108 },
  };
}

function drawMatrixCard(ctx: CanvasRenderingContext2D, panel: Panel, matrix: Matrix2, label: string): void {
  drawPanel(ctx, panel, "matrix A");
  ctx.save();
  ctx.font = "22px var(--font-mono)";
  ctx.fillStyle = sceneColors.white;
  ctx.fillText(`[ ${matrix.a.toFixed(2)}   ${matrix.b.toFixed(2)} ]`, panel.x + 18, panel.y + 72);
  ctx.fillText(`[ ${matrix.c.toFixed(2)}   ${matrix.d.toFixed(2)} ]`, panel.x + 18, panel.y + 118);
  ctx.font = "13px var(--font-mono)";
  ctx.fillStyle = sceneColors.yellow;
  ctx.fillText(label, panel.x + 18, panel.y + 178);
  ctx.fillStyle = sceneColors.grey;
  ctx.fillText("x′ = A x", panel.x + 18, panel.y + 216);
  ctx.restore();
}

function drawPhaseField(ctx: CanvasRenderingContext2D, panel: Panel, matrix: Matrix2): void {
  drawPanel(ctx, panel, "phase plane: x′ = Ax");
  drawAxes(ctx, panel, range, range);
  for (let i = 0; i <= 16; i += 1) {
    for (let j = 0; j <= 16; j += 1) {
      const x = range[0] + ((range[1] - range[0]) * i) / 16;
      const y = range[0] + ((range[1] - range[0]) * j) / 16;
      const v = matrixVector(matrix, { x, y });
      const mag = Math.hypot(v.x, v.y) || 1;
      const p = panelPoint(panel, x, y, range, range);
      const scale = Math.min(16, 10 + mag * 2.2) / mag;
      const q = { x: p.x + v.x * scale, y: p.y - v.y * scale };
      drawArrowPx(ctx, p, q, mag > 2.5 ? sceneColors.teal : sceneColors.grey, 1.2);
    }
  }
}

function drawEigenLines(ctx: CanvasRenderingContext2D, panel: Panel, matrix: Matrix2): void {
  const roots = eigenvalues(matrix);
  if (Math.abs(roots[0].im) > 0.04) return;
  roots.forEach((root, index) => {
    const v = realEigenvector(matrix, root.re);
    const a = panelPoint(panel, -v.x * 4, -v.y * 4, range, range);
    const b = panelPoint(panel, v.x * 4, v.y * 4, range, range);
    ctx.save();
    ctx.strokeStyle = index === 0 ? sceneColors.yellow : sceneColors.green;
    ctx.lineWidth = 4;
    ctx.globalAlpha = Math.abs(roots[0].re - roots[1].re) < 0.05 && index === 1 ? 0.25 : 0.85;
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.stroke();
    ctx.restore();
  });
}

export function EigenExplorer({ active }: SceneProps) {
  const [matrix, setMatrix] = useState<Matrix2>(presets.spiral);
  const [preset, setPreset] = useState("spiral");
  const [seeds, setSeeds] = useState<Pt[]>([{ x: 1.4, y: 0.4 }, { x: -1, y: 1.2 }]);
  const draggingEigen = useRef(false);
  const roots = useMemo(() => eigenvalues(matrix), [matrix]);
  const label = useMemo(() => classifyMatrix(matrix), [matrix]);
  const paths = useMemo(() => seeds.map((seed) => traceMatrixTrajectory(matrix, seed)), [matrix, seeds]);

  const setEntry = (key: keyof Matrix2, value: number) => setMatrix((current) => ({ ...current, [key]: value }));
  const choosePreset = (name: string) => {
    setPreset(name);
    setMatrix(presets[name]);
  };

  const applyEigenDrag = (canvas: HTMLCanvasElement, event: PointerEvent<HTMLCanvasElement>) => {
    const { plane } = matrixPanels(canvas.clientWidth, canvas.clientHeight);
    const z = pointToComplex(plane, pointerPos(canvas, event), rootRe, rootIm);
    const re = clamp(z.re, -2.8, 2.8);
    const im = Math.abs(z.im) < 0.08 ? 0 : clamp(z.im, -2.8, 2.8);
    setMatrix(im === 0 ? { a: re, b: 0.35, c: 0, d: roots[1].re } : { a: re, b: -im, c: im, d: re });
  };

  const draw = useCallback(
    (ctx: CanvasRenderingContext2D) => {
      clear(ctx);
      const { matrix: matrixPanel, plane, phase } = matrixPanels(ctx.canvas.clientWidth, ctx.canvas.clientHeight);
      drawMatrixCard(ctx, matrixPanel, matrix, label);
      drawComplexPlane(ctx, plane, roots[0], { reRange: rootRe, imRange: rootIm, title: "eigenvalues" });
      const second = complexToPoint(plane, roots[1], rootRe, rootIm);
      drawDot(ctx, second, 6, sceneColors.green, true);
      drawPhaseField(ctx, phase, matrix);
      drawEigenLines(ctx, phase, matrix);
      paths.forEach((path, index) => {
        drawCurve(ctx, phase, path, range, range, index % 2 === 0 ? sceneColors.blue : sceneColors.green, active ? 2.9 : 2);
        const seed = panelPoint(phase, seeds[index].x, seeds[index].y, range, range);
        drawDot(ctx, seed, 4, sceneColors.yellow);
      });
      drawReadout(ctx, [
        `λ1 = ${roots[0].re.toFixed(3)} ${roots[0].im >= 0 ? "+" : "-"} ${Math.abs(roots[0].im).toFixed(3)}i`,
        `λ2 = ${roots[1].re.toFixed(3)} ${roots[1].im >= 0 ? "+" : "-"} ${Math.abs(roots[1].im).toFixed(3)}i`,
        label,
        "click phase plane to drop a trajectory",
      ]);
    },
    [active, label, matrix, paths, roots, seeds],
  );
  const ref = useScene(draw, [draw]);

  return (
    <div className="grid gap-3 p-3">
      <canvas
        ref={ref}
        className="h-[460px] w-full touch-none bg-[var(--bg-scene)]"
        aria-label="Linked matrix eigenvalue and phase portrait explorer"
        onPointerDown={(event) => {
          const panels = matrixPanels(event.currentTarget.clientWidth, event.currentTarget.clientHeight);
          const p = pointerPos(event.currentTarget, event);
          if (inPanel(panels.plane, p)) {
            draggingEigen.current = true;
            event.currentTarget.setPointerCapture(event.pointerId);
            applyEigenDrag(event.currentTarget, event);
          } else if (inPanel(panels.phase, p)) {
            const seed = pointFromPanel(panels.phase, p, range, range);
            setSeeds((current) => [...current.slice(-7), seed]);
          }
        }}
        onPointerMove={(event) => {
          if (!draggingEigen.current || event.buttons !== 1) return;
          applyEigenDrag(event.currentTarget, event);
        }}
        onPointerUp={() => {
          draggingEigen.current = false;
        }}
      />
      <SegmentedControl label="Preset" value={preset} options={presetOptions.map(({ label, value }) => ({ label, value }))} onChange={choosePreset} />
      <div className="grid gap-3 sm:grid-cols-4">
        <Slider label="a_{11}" value={matrix.a} min={-2.4} max={2.4} step={0.05} formatValue={(value) => value.toFixed(2)} onChange={(value) => setEntry("a", value)} />
        <Slider label="a_{12}" value={matrix.b} min={-2.4} max={2.4} step={0.05} formatValue={(value) => value.toFixed(2)} onChange={(value) => setEntry("b", value)} />
        <Slider label="a_{21}" value={matrix.c} min={-2.4} max={2.4} step={0.05} formatValue={(value) => value.toFixed(2)} onChange={(value) => setEntry("c", value)} />
        <Slider label="a_{22}" value={matrix.d} min={-2.4} max={2.4} step={0.05} formatValue={(value) => value.toFixed(2)} onChange={(value) => setEntry("d", value)} />
      </div>
    </div>
  );
}
