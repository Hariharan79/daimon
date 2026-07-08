import type { Complex } from "@/lib/math/complex";
import { drawArrowPx, drawDot, drawPanel, panelPoint, pointFromPanel, sceneColors, type Panel, type Pt } from "./canvas";

export type RootCase = "two real roots" | "repeated root" | "complex pair";

export function classifyRoot(root: Complex): RootCase {
  if (Math.abs(root.im) > 0.04) return "complex pair";
  if (Math.abs(root.re) < 0.04) return "repeated root";
  return "two real roots";
}

export function complexToPoint(panel: Panel, root: Complex, reRange: [number, number], imRange: [number, number]): Pt {
  return panelPoint(panel, root.re, root.im, reRange, imRange);
}

export function pointToComplex(panel: Panel, point: Pt, reRange: [number, number], imRange: [number, number]): Complex {
  const p = pointFromPanel(panel, point, reRange, imRange);
  return { re: p.x, im: p.y };
}

export function drawComplexPlane(
  ctx: CanvasRenderingContext2D,
  panel: Panel,
  root: Complex,
  options: { reRange?: [number, number]; imRange?: [number, number]; title?: string } = {},
): void {
  const reRange = options.reRange ?? [-2.5, 2.5];
  const imRange = options.imRange ?? [-4, 4];
  drawPanel(ctx, panel, options.title ?? "complex plane");
  ctx.save();
  ctx.strokeStyle = sceneColors.greyDim;
  ctx.lineWidth = 1;
  for (let re = Math.ceil(reRange[0]); re <= reRange[1]; re += 1) {
    const a = panelPoint(panel, re, imRange[0], reRange, imRange);
    const b = panelPoint(panel, re, imRange[1], reRange, imRange);
    ctx.globalAlpha = re === 0 ? 0.95 : 0.25;
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.stroke();
  }
  for (let im = Math.ceil(imRange[0]); im <= imRange[1]; im += 1) {
    const a = panelPoint(panel, reRange[0], im, reRange, imRange);
    const b = panelPoint(panel, reRange[1], im, reRange, imRange);
    ctx.globalAlpha = im === 0 ? 0.95 : 0.25;
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;

  const left = panelPoint(panel, reRange[0], 0, reRange, imRange);
  const origin = panelPoint(panel, 0, 0, reRange, imRange);
  ctx.fillStyle = sceneColors.green;
  ctx.globalAlpha = 0.08;
  ctx.fillRect(panel.x, panel.y, Math.max(0, origin.x - panel.x), panel.h);
  ctx.fillStyle = sceneColors.red;
  ctx.fillRect(origin.x, panel.y, Math.max(0, panel.x + panel.w - origin.x), panel.h);
  ctx.globalAlpha = 1;

  drawArrowPx(ctx, left, { x: panel.x + panel.w - 8, y: left.y }, sceneColors.grey, 1.4);
  drawArrowPx(ctx, origin, panelPoint(panel, 0, imRange[1], reRange, imRange), sceneColors.grey, 1.4);
  ctx.font = "12px var(--font-mono)";
  ctx.fillStyle = sceneColors.grey;
  ctx.fillText("Re", panel.x + panel.w - 26, left.y - 8);
  ctx.fillText("Im", origin.x + 6, panel.y + 14);

  const z = complexToPoint(panel, root, reRange, imRange);
  const mirror = complexToPoint(panel, { re: root.re, im: -root.im }, reRange, imRange);
  ctx.setLineDash([6, 6]);
  ctx.strokeStyle = sceneColors.grey;
  ctx.beginPath();
  ctx.moveTo(z.x, z.y);
  ctx.lineTo(mirror.x, mirror.y);
  ctx.stroke();
  ctx.setLineDash([]);
  drawDot(ctx, mirror, 5, sceneColors.blueSoft, Math.abs(root.im) > 0.04);
  drawDot(ctx, z, 7, sceneColors.yellow);
  ctx.restore();
}
