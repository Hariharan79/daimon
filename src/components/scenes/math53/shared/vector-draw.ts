import { arrow, dot, label } from "@/lib/engine/draw";
import type { MathPoint } from "@/lib/engine/space";
import type { CoordinateSpace } from "@/lib/engine/space";
import { colormap } from "@/lib/colors";
import { drawContours, sceneColors } from "./canvas";
import type { Vec2, VectorField } from "./vector-field";
import { mag, scale, unit } from "./vector-field";

export function drawQuiver(ctx: CanvasRenderingContext2D, space: CoordinateSpace, field: VectorField, density = 13): void {
  for (let i = 0; i <= density; i += 1) {
    for (let j = 0; j <= density; j += 1) {
      const x = -3.4 + (6.8 * i) / density;
      const y = -3 + (6 * j) / density;
      const v = field(x, y);
      const len = Math.min(0.35, 0.2 + 0.08 * mag(v));
      const u = unit(v);
      arrow(ctx, space, { x, y }, { x: x + u.x * len, y: y + u.y * len }, { color: colormap(Math.min(1, mag(v) * 0.45)), width: 1.7 });
    }
  }
}

export function drawPath(ctx: CanvasRenderingContext2D, space: CoordinateSpace, points: MathPoint[], color = sceneColors.blue, width = 3): void {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.beginPath();
  points.forEach((p, index) => {
    const px = space.toPx(p);
    if (index === 0) ctx.moveTo(px.x, px.y);
    else ctx.lineTo(px.x, px.y);
  });
  ctx.stroke();
}

export function drawStripChart(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, values: number[], marker?: number): void {
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = Math.max(0.001, max - min);
  ctx.strokeStyle = sceneColors.greyDim;
  ctx.lineWidth = 1;
  ctx.strokeRect(x, y, w, h);
  ctx.beginPath();
  values.forEach((value, index) => {
    const px = x + (w * index) / Math.max(1, values.length - 1);
    const py = y + h - ((value - min) / span) * h;
    if (index === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  });
  ctx.strokeStyle = sceneColors.green;
  ctx.lineWidth = 2;
  ctx.stroke();
  if (marker !== undefined) {
    const index = Math.max(0, Math.min(values.length - 1, marker));
    const px = x + (w * index) / Math.max(1, values.length - 1);
    ctx.strokeStyle = sceneColors.yellow;
    ctx.beginPath();
    ctx.moveTo(px, y);
    ctx.lineTo(px, y + h);
    ctx.stroke();
  }
}

export function drawPotentialContours(ctx: CanvasRenderingContext2D, space: CoordinateSpace, potential: (x: number, y: number) => number): void {
  const levels = Array.from({ length: 10 }, (_, i) => -0.15 + i * 0.16);
  drawContours(ctx, space, potential, levels, 3.7, 50);
}

export function drawProbeVector(ctx: CanvasRenderingContext2D, space: CoordinateSpace, p: MathPoint, v: Vec2, color = sceneColors.green): void {
  const shown = scale(unit(v), Math.min(0.85, 0.35 + mag(v) * 0.22));
  arrow(ctx, space, p, { x: p.x + shown.x, y: p.y + shown.y }, { color, width: 4 });
}

export function drawPointLabel(ctx: CanvasRenderingContext2D, space: CoordinateSpace, p: MathPoint, text: string, color = sceneColors.white): void {
  dot(ctx, space, p, 0.08, color);
  label(ctx, space, text, { x: p.x + 0.14, y: p.y + 0.22 }, color);
}

