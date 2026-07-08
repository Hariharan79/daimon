import { BLUE, BLUE_B, GREEN, GREY_B, GREY_D, RED, WHITE, YELLOW, colormap } from "@/lib/colors";
import { arrow, clearScene, dot, grid, label } from "@/lib/engine/draw";
import type { MathPoint } from "@/lib/engine/space";
import type { CoordinateSpace } from "@/lib/engine/space";
import type { ScalarField, Vec2 } from "@/lib/math/gradient";
import type { PointerEvent } from "react";

export const sceneColors = { blue: BLUE, blueSoft: BLUE_B, green: GREEN, grey: GREY_B, greyDim: GREY_D, red: RED, white: WHITE, yellow: YELLOW };

export function pointFromPointer(canvas: HTMLCanvasElement, event: PointerEvent<HTMLCanvasElement>, frameHeight = 8): MathPoint {
  const rect = canvas.getBoundingClientRect();
  const x = event.clientX - rect.left;
  const y = event.clientY - rect.top;
  const pxPerUnit = rect.height / frameHeight;
  return {
    x: (x - rect.width / 2) / pxPerUnit,
    y: (rect.height / 2 - y) / pxPerUnit,
  };
}

export function drawSceneBase(ctx: CanvasRenderingContext2D, space: CoordinateSpace, step = 0.5): void {
  clearScene(ctx);
  space.setCenter({ x: 0, y: 0 });
  grid(ctx, space, step, { color: GREY_D, alpha: 0.16, width: 1 });
}

export function drawVector(ctx: CanvasRenderingContext2D, space: CoordinateSpace, v: Vec2, color = BLUE, width = 4): void {
  arrow(ctx, space, { x: 0, y: 0 }, v, { color, width });
  dot(ctx, space, v, 0.075, color);
}

export function drawReadout(ctx: CanvasRenderingContext2D, lines: string[]): void {
  ctx.save();
  ctx.font = "13px var(--font-mono)";
  ctx.textBaseline = "top";
  ctx.fillStyle = WHITE;
  lines.forEach((line, index) => {
    ctx.fillText(line, 16, 16 + index * 20);
  });
  ctx.restore();
}

export function drawContours(
  ctx: CanvasRenderingContext2D,
  space: CoordinateSpace,
  f: ScalarField,
  levels: number[],
  bounds = 3.8,
  samples = 54,
): void {
  const step = (bounds * 2) / samples;
  const interp = (a: Vec2, b: Vec2, fa: number, fb: number, level: number): Vec2 => {
    const t = Math.abs(fb - fa) < 1e-9 ? 0.5 : (level - fa) / (fb - fa);
    return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
  };

  levels.forEach((level, levelIndex) => {
    ctx.strokeStyle = colormap(levelIndex / Math.max(1, levels.length - 1));
    ctx.globalAlpha = 0.38;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    for (let i = 0; i < samples; i += 1) {
      for (let j = 0; j < samples; j += 1) {
        const p0 = { x: -bounds + i * step, y: -bounds + j * step };
        const p1 = { x: p0.x + step, y: p0.y };
        const p2 = { x: p0.x + step, y: p0.y + step };
        const p3 = { x: p0.x, y: p0.y + step };
        const vals = [f(p0.x, p0.y), f(p1.x, p1.y), f(p2.x, p2.y), f(p3.x, p3.y)];
        const points: Vec2[] = [];
        const corners = [p0, p1, p2, p3];
        for (let edge = 0; edge < 4; edge += 1) {
          const next = (edge + 1) % 4;
          const a = vals[edge] - level;
          const b = vals[next] - level;
          if (a === 0 || a * b < 0) {
            points.push(interp(corners[edge], corners[next], vals[edge], vals[next], level));
          }
        }
        if (points.length >= 2) {
          const a = space.toPx(points[0]);
          const b = space.toPx(points[1]);
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
        }
      }
    }
    ctx.stroke();
  });
  ctx.globalAlpha = 1;
}

export function drawLabeledDot(ctx: CanvasRenderingContext2D, space: CoordinateSpace, p: MathPoint, text: string, color = BLUE): void {
  dot(ctx, space, p, 0.09, color);
  label(ctx, space, text, { x: p.x + 0.14, y: p.y + 0.2 }, color);
}
