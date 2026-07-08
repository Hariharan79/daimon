"use client";

import { useCallback, useRef, useState } from "react";
import type { PointerEvent } from "react";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { Slider } from "@/components/ui/Slider";
import { useScene } from "@/lib/engine/scene";
import type { CoordinateSpace } from "@/lib/engine/space";
import { arrow } from "@/lib/engine/draw";
import { drawReadout, drawSceneBase, sceneColors } from "../shared/canvas";

type Preset = "polar" | "linear" | "shear";
type Pt = { x: number; y: number };

const options: Array<{ label: string; value: Preset }> = [
  { label: "Polar", value: "polar" },
  { label: "Linear", value: "linear" },
  { label: "Shear", value: "shear" },
];

function det(a: Pt, b: Pt): number {
  return a.x * b.y - a.y * b.x;
}

function mapPoint(preset: Preset, u: number, v: number, m: [number, number, number, number]): Pt {
  if (preset === "polar") {
    const r = (u + 2.2) / 1.6;
    const theta = (Math.PI * v) / 2;
    return { x: r * Math.cos(theta), y: r * Math.sin(theta) };
  }
  if (preset === "shear") return { x: u + 0.52 * v + 0.18 * Math.sin(v * 2), y: v + 0.28 * Math.sin(u * 1.5) };
  return { x: m[0] * u + m[1] * v, y: m[2] * u + m[3] * v };
}

function tangent(preset: Preset, u: number, v: number, m: [number, number, number, number]): { tu: Pt; tv: Pt } {
  const h = 0.004;
  const up = mapPoint(preset, u + h, v, m);
  const um = mapPoint(preset, u - h, v, m);
  const vp = mapPoint(preset, u, v + h, m);
  const vm = mapPoint(preset, u, v - h, m);
  return {
    tu: { x: (up.x - um.x) / (2 * h), y: (up.y - um.y) / (2 * h) },
    tv: { x: (vp.x - vm.x) / (2 * h), y: (vp.y - vm.y) / (2 * h) },
  };
}

function panelPoint(x: number, y: number, box: { x: number; y: number; w: number; h: number }, scale = 2.5): Pt {
  return { x: box.x + box.w / 2 + (x / scale) * (box.w / 2), y: box.y + box.h / 2 - (y / scale) * (box.h / 2) };
}

function drawLine(ctx: CanvasRenderingContext2D, points: Pt[], color: string, width = 1.5): void {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.beginPath();
  points.forEach((p, index) => {
    if (index === 0) ctx.moveTo(p.x, p.y);
    else ctx.lineTo(p.x, p.y);
  });
  ctx.stroke();
}

export function JacobianWarp() {
  const [preset, setPreset] = useState<Preset>("polar");
  const [resolution, setResolution] = useState(9);
  const [m00, setM00] = useState(1.15);
  const [m01, setM01] = useState(0.35);
  const [m10, setM10] = useState(0.15);
  const [m11, setM11] = useState(0.85);
  const [cell, setCell] = useState({ i: 4, j: 5 });
  const dragging = useRef(false);

  const draw = useCallback(
    (ctx: CanvasRenderingContext2D, space: CoordinateSpace) => {
      drawSceneBase(ctx, space, 0.5);
      const n = Math.round(resolution);
      const left = { x: 24, y: 58, w: ctx.canvas.clientWidth * 0.42, h: ctx.canvas.clientHeight - 112 };
      const right = { x: ctx.canvas.clientWidth * 0.54, y: 58, w: ctx.canvas.clientWidth * 0.42, h: ctx.canvas.clientHeight - 112 };
      const matrix: [number, number, number, number] = [m00, m01, m10, m11];
      const step = 4 / n;
      const u0 = -2 + cell.i * step;
      const v0 = -2 + cell.j * step;
      const center = { x: u0 + step / 2, y: v0 + step / 2 };
      const tan = tangent(preset, center.x, center.y, matrix);
      const area = Math.abs(det(tan.tu, tan.tv));

      ctx.strokeStyle = sceneColors.greyDim;
      ctx.lineWidth = 1;
      ctx.strokeRect(left.x, left.y, left.w, left.h);
      ctx.strokeRect(right.x, right.y, right.w, right.h);
      for (let k = 0; k <= n; k += 1) {
        const v = -2 + k * step;
        const u = -2 + k * step;
        drawLine(ctx, [panelPoint(-2, v, left, 2.2), panelPoint(2, v, left, 2.2)], sceneColors.greyDim);
        drawLine(ctx, [panelPoint(u, -2, left, 2.2), panelPoint(u, 2, left, 2.2)], sceneColors.greyDim);
        const row = Array.from({ length: 80 }, (_, s) => mapPoint(preset, -2 + (4 * s) / 79, v, matrix)).map((p) => panelPoint(p.x, p.y, right, 3));
        const col = Array.from({ length: 80 }, (_, s) => mapPoint(preset, u, -2 + (4 * s) / 79, matrix)).map((p) => panelPoint(p.x, p.y, right, 3));
        drawLine(ctx, row, sceneColors.blue, 1.2);
        drawLine(ctx, col, sceneColors.blue, 1.2);
      }

      const square = [
        panelPoint(u0, v0, left, 2.2),
        panelPoint(u0 + step, v0, left, 2.2),
        panelPoint(u0 + step, v0 + step, left, 2.2),
        panelPoint(u0, v0 + step, left, 2.2),
      ];
      ctx.fillStyle = sceneColors.yellow;
      ctx.globalAlpha = 0.28;
      ctx.beginPath();
      square.forEach((p, index) => (index === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
      ctx.closePath();
      ctx.fill();
      ctx.globalAlpha = 1;
      drawLine(ctx, [...square, square[0]], sceneColors.yellow, 3);

      const image = [
        mapPoint(preset, u0, v0, matrix),
        mapPoint(preset, u0 + step, v0, matrix),
        mapPoint(preset, u0 + step, v0 + step, matrix),
        mapPoint(preset, u0, v0 + step, matrix),
      ].map((p) => panelPoint(p.x, p.y, right, 3));
      ctx.fillStyle = sceneColors.green;
      ctx.globalAlpha = 0.3;
      ctx.beginPath();
      image.forEach((p, index) => (index === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
      ctx.closePath();
      ctx.fill();
      ctx.globalAlpha = 1;
      drawLine(ctx, [...image, image[0]], sceneColors.green, 3);

      const imageCenter = mapPoint(preset, center.x, center.y, matrix);
      const cPx = panelPoint(imageCenter.x, imageCenter.y, right, 3);
      const scaleVec = step;
      const tuEnd = panelPoint(imageCenter.x + tan.tu.x * scaleVec, imageCenter.y + tan.tu.y * scaleVec, right, 3);
      const tvEnd = panelPoint(imageCenter.x + tan.tv.x * scaleVec, imageCenter.y + tan.tv.y * scaleVec, right, 3);
      arrow(ctx, space, { x: (cPx.x - ctx.canvas.clientWidth / 2) / 45, y: (ctx.canvas.clientHeight / 2 - cPx.y) / 45 }, { x: (tuEnd.x - ctx.canvas.clientWidth / 2) / 45, y: (ctx.canvas.clientHeight / 2 - tuEnd.y) / 45 }, { color: sceneColors.yellow, width: 3 });
      arrow(ctx, space, { x: (cPx.x - ctx.canvas.clientWidth / 2) / 45, y: (ctx.canvas.clientHeight / 2 - cPx.y) / 45 }, { x: (tvEnd.x - ctx.canvas.clientWidth / 2) / 45, y: (ctx.canvas.clientHeight / 2 - tvEnd.y) / 45 }, { color: sceneColors.red, width: 3 });

      ctx.font = "13px var(--font-mono)";
      ctx.fillStyle = sceneColors.white;
      ctx.fillText("(u,v) grid", left.x, 34);
      ctx.fillText("T(u,v) image", right.x, 34);
      drawReadout(ctx, [`|J| = ${area.toFixed(3)}`, `cell area ≈ ${(area * step * step).toFixed(3)}`, `resolution = ${n}`]);
    },
    [cell, m00, m01, m10, m11, preset, resolution],
  );
  const ref = useScene(draw, [draw]);

  const selectCell = (canvas: HTMLCanvasElement, event: PointerEvent<HTMLCanvasElement>) => {
    const rect = canvas.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    const box = { x: 24, y: 58, w: rect.width * 0.42, h: rect.height - 112 };
    const n = Math.round(resolution);
    if (x < box.x || x > box.x + box.w || y < box.y || y > box.y + box.h) return;
    setCell({ i: Math.max(0, Math.min(n - 1, Math.floor(((x - box.x) / box.w) * n))), j: Math.max(0, Math.min(n - 1, Math.floor(((y - box.y) / box.h) * n))) });
  };

  return (
    <div className="grid gap-3 p-3">
      <canvas
        ref={ref}
        className="h-[360px] w-full touch-none bg-[var(--bg-scene)]"
        aria-label="Jacobian linked grid warp"
        onPointerDown={(event) => {
          dragging.current = true;
          event.currentTarget.setPointerCapture(event.pointerId);
          selectCell(event.currentTarget, event);
        }}
        onPointerMove={(event) => {
          if (dragging.current || event.buttons === 1) selectCell(event.currentTarget, event);
        }}
        onPointerUp={() => {
          dragging.current = false;
        }}
      />
      <div className="grid gap-3">
        <SegmentedControl label="Map" value={preset} options={options} onChange={setPreset} />
        <Slider label="Resolution" value={resolution} min={4} max={16} step={1} formatValue={(value) => `${Math.round(value)}×${Math.round(value)}`} onChange={setResolution} />
        {preset === "linear" ? (
          <div className="grid gap-3 sm:grid-cols-4">
            <Slider label="a" value={m00} min={-1.6} max={1.8} step={0.01} formatValue={(value) => value.toFixed(2)} onChange={setM00} />
            <Slider label="b" value={m01} min={-1.6} max={1.8} step={0.01} formatValue={(value) => value.toFixed(2)} onChange={setM01} />
            <Slider label="c" value={m10} min={-1.6} max={1.8} step={0.01} formatValue={(value) => value.toFixed(2)} onChange={setM10} />
            <Slider label="d" value={m11} min={-1.6} max={1.8} step={0.01} formatValue={(value) => value.toFixed(2)} onChange={setM11} />
          </div>
        ) : null}
      </div>
    </div>
  );
}
