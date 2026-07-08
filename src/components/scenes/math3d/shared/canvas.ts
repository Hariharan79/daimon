import type { PointerEvent } from "react";
import { BLUE, BLUE_B, GREEN, GREY_B, GREY_D, RED, TEAL, WHITE, YELLOW, colormap } from "@/lib/colors";
import { smooth } from "@/lib/easing";

export interface Panel {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface Pt {
  x: number;
  y: number;
}

export const sceneColors = {
  blue: BLUE,
  blueSoft: BLUE_B,
  green: GREEN,
  grey: GREY_B,
  greyDim: GREY_D,
  red: RED,
  teal: TEAL,
  white: WHITE,
  yellow: YELLOW,
};

export const curveColors = [BLUE, GREEN, TEAL, RED, "#9A72AC", "#F0AC5F"] as const;

export function clear(ctx: CanvasRenderingContext2D): void {
  const background = getComputedStyle(document.documentElement).getPropertyValue("--bg-scene") || "#333333";
  ctx.fillStyle = background;
  ctx.fillRect(0, 0, ctx.canvas.clientWidth, ctx.canvas.clientHeight);
}

export function panelPoint(panel: Panel, x: number, y: number, xRange: [number, number], yRange: [number, number]): Pt {
  return {
    x: panel.x + ((x - xRange[0]) / (xRange[1] - xRange[0])) * panel.w,
    y: panel.y + panel.h - ((y - yRange[0]) / (yRange[1] - yRange[0])) * panel.h,
  };
}

export function pointFromPanel(panel: Panel, px: Pt, xRange: [number, number], yRange: [number, number]): Pt {
  return {
    x: xRange[0] + ((px.x - panel.x) / panel.w) * (xRange[1] - xRange[0]),
    y: yRange[0] + ((panel.y + panel.h - px.y) / panel.h) * (yRange[1] - yRange[0]),
  };
}

export function pointerPos(canvas: HTMLCanvasElement, event: PointerEvent<HTMLCanvasElement>): Pt {
  const rect = canvas.getBoundingClientRect();
  return { x: event.clientX - rect.left, y: event.clientY - rect.top };
}

export function inPanel(panel: Panel, p: Pt): boolean {
  return p.x >= panel.x && p.x <= panel.x + panel.w && p.y >= panel.y && p.y <= panel.y + panel.h;
}

export function drawPanel(ctx: CanvasRenderingContext2D, panel: Panel, title?: string): void {
  ctx.save();
  ctx.strokeStyle = sceneColors.greyDim;
  ctx.lineWidth = 1;
  ctx.strokeRect(panel.x, panel.y, panel.w, panel.h);
  if (title) {
    ctx.font = "13px var(--font-mono)";
    ctx.fillStyle = sceneColors.white;
    ctx.fillText(title, panel.x, panel.y - 12);
  }
  ctx.restore();
}

export function drawAxes(ctx: CanvasRenderingContext2D, panel: Panel, xRange: [number, number], yRange: [number, number]): void {
  ctx.save();
  ctx.strokeStyle = sceneColors.greyDim;
  ctx.lineWidth = 1;
  ctx.beginPath();
  if (yRange[0] <= 0 && yRange[1] >= 0) {
    const a = panelPoint(panel, xRange[0], 0, xRange, yRange);
    const b = panelPoint(panel, xRange[1], 0, xRange, yRange);
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
  }
  if (xRange[0] <= 0 && xRange[1] >= 0) {
    const a = panelPoint(panel, 0, yRange[0], xRange, yRange);
    const b = panelPoint(panel, 0, yRange[1], xRange, yRange);
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
  }
  ctx.stroke();
  ctx.restore();
}

export function drawReadoutPanel(ctx: CanvasRenderingContext2D, lines: string[], x = 12, y = 12): void {
  const padding = 12;
  const lineHeight = 20;
  ctx.save();
  ctx.font = "13px var(--font-mono)";
  ctx.textBaseline = "top";
  const width = Math.max(...lines.map((line) => ctx.measureText(line).width), 0) + padding * 2;
  const height = Math.max(lineHeight, lines.length * lineHeight) + padding * 2 - 4;
  ctx.fillStyle = "rgba(43, 43, 43, 0.82)";
  ctx.fillRect(x, y, width, height);
  ctx.strokeStyle = "rgba(221, 221, 221, 0.22)";
  ctx.lineWidth = 1;
  ctx.strokeRect(x + 0.5, y + 0.5, width - 1, height - 1);
  ctx.fillStyle = sceneColors.white;
  lines.forEach((line, index) => ctx.fillText(line, x + padding, y + padding + index * lineHeight));
  ctx.restore();
}

export function drawCaption(ctx: CanvasRenderingContext2D, text: string, position: "top" | "bottom" = "top"): void {
  const paddingX = 12;
  const paddingY = 7;
  ctx.save();
  ctx.font = "13px var(--font-mono)";
  ctx.textBaseline = "middle";
  ctx.textAlign = "center";
  const width = ctx.measureText(text).width + paddingX * 2;
  const height = 28;
  const x = ctx.canvas.clientWidth / 2 - width / 2;
  const y = position === "top" ? 12 : ctx.canvas.clientHeight - height - 12;
  ctx.fillStyle = "rgba(43, 43, 43, 0.82)";
  ctx.fillRect(x, y, width, height);
  ctx.strokeStyle = "rgba(221, 221, 221, 0.22)";
  ctx.strokeRect(x + 0.5, y + 0.5, width - 1, height - 1);
  ctx.fillStyle = sceneColors.white;
  ctx.fillText(text, ctx.canvas.clientWidth / 2, y + paddingY + 7);
  ctx.restore();
}

export function drawReadout(ctx: CanvasRenderingContext2D, lines: string[], x = 12, y = 12): void {
  drawReadoutPanel(ctx, lines, x, y);
}

export function drawInlineReadout(ctx: CanvasRenderingContext2D, lines: string[], x = 16, y = 16): void {
  ctx.save();
  ctx.font = "13px var(--font-mono)";
  ctx.textBaseline = "top";
  ctx.fillStyle = sceneColors.white;
  lines.forEach((line, index) => ctx.fillText(line, x, y + index * 20));
  ctx.restore();
}

export function drawCurve(
  ctx: CanvasRenderingContext2D,
  panel: Panel,
  points: Pt[],
  xRange: [number, number],
  yRange: [number, number],
  color = BLUE,
  width = 3,
  dash: number[] = [],
): void {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.setLineDash(dash);
  ctx.beginPath();
  let started = false;
  points.forEach((p) => {
    if (!Number.isFinite(p.x) || !Number.isFinite(p.y)) {
      started = false;
      return;
    }
    const px = panelPoint(panel, p.x, p.y, xRange, yRange);
    if (!started) {
      ctx.moveTo(px.x, px.y);
      started = true;
    } else {
      ctx.lineTo(px.x, px.y);
    }
  });
  ctx.stroke();
  ctx.restore();
}

export function drawDot(ctx: CanvasRenderingContext2D, p: Pt, radius: number, color = WHITE, fill = true): void {
  ctx.save();
  ctx.beginPath();
  ctx.arc(p.x, p.y, Math.max(0.5, radius), 0, Math.PI * 2);
  if (fill) {
    ctx.fillStyle = color;
    ctx.fill();
  } else {
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  ctx.restore();
}

export function drawArrowPx(ctx: CanvasRenderingContext2D, from: Pt, to: Pt, color = YELLOW, width = 2): void {
  const angle = Math.atan2(to.y - from.y, to.x - from.x);
  const tip = Math.max(8, width * 4);
  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(from.x, from.y);
  ctx.lineTo(to.x, to.y);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(to.x, to.y);
  ctx.lineTo(to.x - tip * Math.cos(angle - Math.PI / 7), to.y - tip * Math.sin(angle - Math.PI / 7));
  ctx.lineTo(to.x - tip * Math.cos(angle + Math.PI / 7), to.y - tip * Math.sin(angle + Math.PI / 7));
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function drawSlopeField(
  ctx: CanvasRenderingContext2D,
  panel: Panel,
  f: (x: number, y: number) => number,
  xRange: [number, number],
  yRange: [number, number],
  density = 18,
): void {
  for (let i = 0; i <= density; i += 1) {
    for (let j = 0; j <= density; j += 1) {
      const x = xRange[0] + ((xRange[1] - xRange[0]) * i) / density;
      const y = yRange[0] + ((yRange[1] - yRange[0]) * j) / density;
      const slope = f(x, y);
      const angle = Math.atan(slope);
      const center = panelPoint(panel, x, y, xRange, yRange);
      const length = Math.min(panel.w, panel.h) / (density * 2.15);
      const dx = Math.cos(angle) * length;
      const dy = -Math.sin(angle) * length;
      const mag = Math.min(1, Math.abs(slope) / 3);
      ctx.save();
      ctx.strokeStyle = colormap(mag);
      ctx.globalAlpha = 0.78;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(center.x - dx, center.y - dy);
      ctx.lineTo(center.x + dx, center.y + dy);
      ctx.stroke();
      ctx.restore();
    }
  }
}

export function easedPulse(time: number, speed = 1): number {
  return smooth((time * speed) % 1);
}
