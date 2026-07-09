import { BLUE, GREEN, GREY_B, GREY_D, WHITE, YELLOW, colormap } from "../colors";
import type { MathPoint } from "./space";
import type { CoordinateSpace } from "./space";

interface DrawOptions {
  color?: string;
  width?: number;
  alpha?: number;
}

function stroke(ctx: CanvasRenderingContext2D, options: DrawOptions, fallback = WHITE): void {
  ctx.strokeStyle = options.color ?? fallback;
  ctx.lineWidth = options.width ?? 4;
  ctx.globalAlpha = options.alpha ?? 1;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
}

export function grid(ctx: CanvasRenderingContext2D, space: CoordinateSpace, step = 1, options: DrawOptions = {}): void {
  const topLeft = space.toMath({ x: 0, y: 0 });
  const bottomRight = space.toMath({ x: ctx.canvas.clientWidth, y: ctx.canvas.clientHeight });
  stroke(ctx, { width: 1, ...options }, GREY_D);
  ctx.beginPath();
  for (let x = Math.ceil(topLeft.x / step) * step; x <= bottomRight.x; x += step) {
    const a = space.toPx({ x, y: topLeft.y });
    const b = space.toPx({ x, y: bottomRight.y });
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
  }
  for (let y = Math.ceil(bottomRight.y / step) * step; y <= topLeft.y; y += step) {
    const a = space.toPx({ x: topLeft.x, y });
    const b = space.toPx({ x: bottomRight.x, y });
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
  }
  ctx.stroke();
  ctx.globalAlpha = 1;
}

export function axes(
  ctx: CanvasRenderingContext2D,
  space: CoordinateSpace,
  options: DrawOptions & { ticks?: boolean; labels?: boolean; progress?: number } = {},
): void {
  const progress = options.progress ?? 1;
  stroke(ctx, options, GREY_B);
  const left = space.toMath({ x: 0, y: 0 }).x;
  const right = space.toMath({ x: ctx.canvas.clientWidth, y: 0 }).x;
  const top = space.toMath({ x: 0, y: 0 }).y;
  const bottom = space.toMath({ x: 0, y: ctx.canvas.clientHeight }).y;
  const x0 = space.toPx({ x: left, y: 0 });
  const x1 = space.toPx({ x: left + (right - left) * progress, y: 0 });
  const y0 = space.toPx({ x: 0, y: bottom });
  const y1 = space.toPx({ x: 0, y: bottom + (top - bottom) * progress });
  ctx.beginPath();
  ctx.moveTo(x0.x, x0.y);
  ctx.lineTo(x1.x, x1.y);
  ctx.moveTo(y0.x, y0.y);
  ctx.lineTo(y1.x, y1.y);
  ctx.stroke();

  if (options.ticks) {
    ctx.fillStyle = options.color ?? GREY_B;
    ctx.font = "12px var(--font-mono)";
    for (let x = Math.ceil(left); x <= right; x += 1) {
      const p = space.toPx({ x, y: 0 });
      ctx.beginPath();
      ctx.moveTo(p.x, p.y - 4);
      ctx.lineTo(p.x, p.y + 4);
      ctx.stroke();
      if (options.labels && x !== 0) {
        ctx.fillText(String(x), p.x + 4, p.y + 16);
      }
    }
  }
}

export function functionCurve(
  ctx: CanvasRenderingContext2D,
  space: CoordinateSpace,
  f: (x: number) => number,
  xRange: [number, number],
  options: DrawOptions & { samples?: number; progress?: number } = {},
): void {
  const samples = options.samples ?? 240;
  const progress = options.progress ?? 1;
  stroke(ctx, options, BLUE);
  ctx.beginPath();
  const count = Math.max(2, Math.floor(samples * progress));
  for (let index = 0; index < count; index += 1) {
    const alpha = index / (samples - 1);
    const x = xRange[0] + (xRange[1] - xRange[0]) * alpha;
    const p = space.toPx({ x, y: f(x) });
    if (index === 0) {
      ctx.moveTo(p.x, p.y);
    } else {
      ctx.lineTo(p.x, p.y);
    }
  }
  ctx.stroke();
  ctx.globalAlpha = 1;
}

export function parametricCurve(
  ctx: CanvasRenderingContext2D,
  space: CoordinateSpace,
  f: (t: number) => MathPoint,
  tRange: [number, number],
  options: DrawOptions & { samples?: number; progress?: number } = {},
): void {
  const samples = options.samples ?? 240;
  const progress = options.progress ?? 1;
  stroke(ctx, options, GREEN);
  ctx.beginPath();
  const count = Math.max(2, Math.floor(samples * progress));
  for (let index = 0; index < count; index += 1) {
    const alpha = index / (samples - 1);
    const p = space.toPx(f(tRange[0] + (tRange[1] - tRange[0]) * alpha));
    if (index === 0) {
      ctx.moveTo(p.x, p.y);
    } else {
      ctx.lineTo(p.x, p.y);
    }
  }
  ctx.stroke();
  ctx.globalAlpha = 1;
}

export function arrow(ctx: CanvasRenderingContext2D, space: CoordinateSpace, from: MathPoint, to: MathPoint, options: DrawOptions = {}): void {
  stroke(ctx, options, YELLOW);
  const a = space.toPx(from);
  const b = space.toPx(to);
  const angle = Math.atan2(b.y - a.y, b.x - a.x);
  const tip = Math.max(9, (options.width ?? 4) * 3);
  ctx.beginPath();
  ctx.moveTo(a.x, a.y);
  ctx.lineTo(b.x, b.y);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(b.x, b.y);
  ctx.lineTo(b.x - tip * Math.cos(angle - Math.PI / 7), b.y - tip * Math.sin(angle - Math.PI / 7));
  ctx.lineTo(b.x - tip * Math.cos(angle + Math.PI / 7), b.y - tip * Math.sin(angle + Math.PI / 7));
  ctx.closePath();
  ctx.fillStyle = options.color ?? YELLOW;
  ctx.fill();
  ctx.globalAlpha = 1;
}

export const vector = arrow;

export function dot(ctx: CanvasRenderingContext2D, space: CoordinateSpace, p: MathPoint, radius = 0.07, color = WHITE): void {
  const px = space.toPx(p);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(px.x, px.y, space.scalePx(radius), 0, Math.PI * 2);
  ctx.fill();
}

export function angleArc(ctx: CanvasRenderingContext2D, space: CoordinateSpace, center: MathPoint, radius: number, start: number, end: number, options: DrawOptions = {}): void {
  const c = space.toPx(center);
  stroke(ctx, options, YELLOW);
  ctx.beginPath();
  ctx.arc(c.x, c.y, space.scalePx(radius), -start, -end, true);
  ctx.stroke();
}

export function vectorField(
  ctx: CanvasRenderingContext2D,
  space: CoordinateSpace,
  f: (x: number, y: number) => [number, number],
  density = 16,
): void {
  const boundsA = space.toMath({ x: 0, y: 0 });
  const boundsB = space.toMath({ x: ctx.canvas.clientWidth, y: ctx.canvas.clientHeight });
  for (let i = 0; i <= density; i += 1) {
    for (let j = 0; j <= density; j += 1) {
      const x = boundsA.x + (boundsB.x - boundsA.x) * (i / density);
      const y = boundsB.y + (boundsA.y - boundsB.y) * (j / density);
      const [vx, vy] = f(x, y);
      const mag = Math.hypot(vx, vy);
      const len = mag === 0 ? 0 : 0.22 / mag;
      arrow(ctx, space, { x, y }, { x: x + vx * len, y: y + vy * len }, { color: colormap(Math.min(1, mag)), width: 2 });
    }
  }
}

export function areaUnderCurve(ctx: CanvasRenderingContext2D, space: CoordinateSpace, f: (x: number) => number, xRange: [number, number], color = BLUE): void {
  const samples = 160;
  ctx.fillStyle = color;
  ctx.globalAlpha = 0.22;
  ctx.beginPath();
  ctx.moveTo(space.toPx({ x: xRange[0], y: 0 }).x, space.toPx({ x: xRange[0], y: 0 }).y);
  for (let index = 0; index < samples; index += 1) {
    const x = xRange[0] + (xRange[1] - xRange[0]) * (index / (samples - 1));
    const p = space.toPx({ x, y: f(x) });
    ctx.lineTo(p.x, p.y);
  }
  const end = space.toPx({ x: xRange[1], y: 0 });
  ctx.lineTo(end.x, end.y);
  ctx.closePath();
  ctx.fill();
  ctx.globalAlpha = 1;
}

export function dashedLine(ctx: CanvasRenderingContext2D, space: CoordinateSpace, a: MathPoint, b: MathPoint, options: DrawOptions = {}): void {
  ctx.save();
  ctx.setLineDash([8, 8]);
  stroke(ctx, options, GREY_B);
  const start = space.toPx(a);
  const end = space.toPx(b);
  ctx.beginPath();
  ctx.moveTo(start.x, start.y);
  ctx.lineTo(end.x, end.y);
  ctx.stroke();
  ctx.restore();
}

export function label(ctx: CanvasRenderingContext2D, space: CoordinateSpace, text: string, mathPos: MathPoint, color = WHITE): void {
  const p = space.toPx(mathPos);
  ctx.fillStyle = color;
  ctx.font = "15px var(--font-body)";
  ctx.fillText(text, p.x, p.y);
}

export function clearScene(ctx: CanvasRenderingContext2D): void {
  const background = getComputedStyle(document.documentElement).getPropertyValue("--bg-scene") || "#333333";
  ctx.fillStyle = background;
  ctx.fillRect(0, 0, ctx.canvas.clientWidth, ctx.canvas.clientHeight);
}

function themeVar(name: string, fallback: string): string {
  if (typeof document === "undefined") {
    return fallback;
  }
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fallback;
}

export function formatQuantity(value: number, digits = 3): string {
  return value.toFixed(digits);
}

export function formatAngleDegrees(value: number): string {
  return `${value.toFixed(1)}°`;
}

export function formatSliderValue(value: number): string {
  return value.toFixed(2);
}

export const sceneHudPanelClassName =
  "pointer-events-none absolute left-4 top-4 border border-[var(--border)] bg-[var(--bg-panel)] p-3 font-mono text-xs leading-5 text-[var(--text)]";

function hudBorderColor(): string {
  const border = themeVar("--border", "#444444");
  if (border.startsWith("#")) {
    const value = border.replace("#", "");
    const normalized = value.length === 3
      ? `${value[0]}${value[0]}${value[1]}${value[1]}${value[2]}${value[2]}`
      : value;
    const r = Number.parseInt(normalized.slice(0, 2), 16);
    const g = Number.parseInt(normalized.slice(2, 4), 16);
    const b = Number.parseInt(normalized.slice(4, 6), 16);
    return `rgba(${r}, ${g}, ${b}, 0.3)`;
  }
  return border;
}

export function drawReadoutPanel(ctx: CanvasRenderingContext2D, lines: string[], x = 16, y = 16): void {
  const padding = 12;
  const lineHeight = 20;
  ctx.save();
  ctx.font = "13px var(--font-mono)";
  ctx.textBaseline = "top";
  const width = Math.max(...lines.map((line) => ctx.measureText(line).width), 0) + padding * 2;
  const height = Math.max(lineHeight, lines.length * lineHeight) + padding * 2 - 4;
  ctx.fillStyle = themeVar("--bg-panel", "#2b2b2b");
  ctx.fillRect(x, y, width, height);
  ctx.strokeStyle = hudBorderColor();
  ctx.lineWidth = 1;
  ctx.strokeRect(x + 0.5, y + 0.5, width - 1, height - 1);
  ctx.fillStyle = themeVar("--text", WHITE);
  lines.forEach((line, index) => ctx.fillText(line, x + padding, y + padding + index * lineHeight));
  ctx.restore();
}

export function drawReadout(ctx: CanvasRenderingContext2D, lines: string[], x = 16, y = 16): void {
  drawReadoutPanel(ctx, lines, x, y);
}

export function drawCaption(ctx: CanvasRenderingContext2D, text: string, position: "top" | "bottom" = "top"): void {
  const paddingX = 12;
  const height = 28;
  ctx.save();
  ctx.font = "13px var(--font-mono)";
  ctx.textBaseline = "middle";
  ctx.textAlign = "center";
  const width = ctx.measureText(text).width + paddingX * 2;
  const x = ctx.canvas.clientWidth / 2 - width / 2;
  const y = position === "top" ? 12 : ctx.canvas.clientHeight - height - 12;
  ctx.fillStyle = themeVar("--bg-panel", "#2b2b2b");
  ctx.fillRect(x, y, width, height);
  ctx.strokeStyle = hudBorderColor();
  ctx.lineWidth = 1;
  ctx.strokeRect(x + 0.5, y + 0.5, width - 1, height - 1);
  ctx.fillStyle = themeVar("--text", WHITE);
  ctx.fillText(text, ctx.canvas.clientWidth / 2, y + height / 2);
  ctx.restore();
}
