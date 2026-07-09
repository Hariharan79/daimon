"use client";

import { useCallback, useMemo, useState } from "react";
import { Slider } from "@/components/ui/Slider";
import type { SceneProps } from "@/content/types";
import { useScene } from "@/lib/engine/scene";
import type { CoordinateSpace } from "@/lib/engine/space";
import { useSettingsStore } from "@/state/settings";
import {
  clear,
  drawAxes,
  drawCaption,
  drawCurve,
  drawPanel,
  drawReadoutPanel,
  panelPoint,
  sceneColors,
  type Panel,
  type Pt,
} from "../shared/canvas";
import { drawComplexPlane } from "../shared/ComplexPlane";
import { dampingLabel, sampleSpring, springPosition, springRoots } from "../shared/systems";

const tRange: [number, number] = [0, 10];
const xRange: [number, number] = [-1.7, 1.7];
const rootRe: [number, number] = [-3.2, 0.6];
const rootIm: [number, number] = [-4, 4];

function drawCoil(ctx: CanvasRenderingContext2D, start: Pt, end: Pt, turns = 10): void {
  ctx.save();
  ctx.strokeStyle = sceneColors.blue;
  ctx.lineWidth = 3;
  ctx.lineJoin = "round";
  ctx.beginPath();
  const length = end.y - start.y;
  for (let i = 0; i <= turns * 24; i += 1) {
    const u = i / (turns * 24);
    const radius = i === 0 || i === turns * 24 ? 0 : 18;
    const x = start.x + Math.sin(u * turns * Math.PI * 2) * radius;
    const y = start.y + u * length;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();
  ctx.restore();
}

function drawDamper(ctx: CanvasRenderingContext2D, x: number, top: number, bottom: number): void {
  ctx.save();
  ctx.strokeStyle = sceneColors.grey;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x, top);
  ctx.lineTo(x, top + 70);
  ctx.strokeRect(x - 18, top + 70, 36, 58);
  ctx.moveTo(x, top + 128);
  ctx.lineTo(x, bottom);
  ctx.stroke();
  ctx.restore();
}

function drawDiscriminantMap(ctx: CanvasRenderingContext2D, panel: Panel, m: number, k: number, c: number): void {
  drawPanel(ctx, panel, "c² vs 4mk");
  ctx.save();
  ctx.fillStyle = sceneColors.blue;
  ctx.globalAlpha = 0.14;
  ctx.fillRect(panel.x, panel.y, panel.w * 0.55, panel.h);
  ctx.fillStyle = sceneColors.green;
  ctx.fillRect(panel.x + panel.w * 0.55, panel.y, panel.w * 0.45, panel.h);
  ctx.globalAlpha = 1;
  ctx.strokeStyle = sceneColors.yellow;
  ctx.lineWidth = 2;
  const boundary = panel.x + panel.w * 0.55;
  ctx.beginPath();
  ctx.moveTo(boundary, panel.y);
  ctx.lineTo(boundary, panel.y + panel.h);
  ctx.stroke();
  const ratio = c * c / Math.max(0.01, 4 * m * k);
  const px = panel.x + Math.min(1, ratio / 1.8) * panel.w;
  ctx.fillStyle = sceneColors.white;
  ctx.font = panel.w < 96 ? "10px var(--font-mono)" : "12px var(--font-mono)";
  if (panel.w < 96) {
    ctx.fillText("under", panel.x + 8, panel.y + panel.h - 26);
    ctx.fillText("over", panel.x + 8, panel.y + panel.h - 10);
  } else {
    ctx.fillText("under", panel.x + 8, panel.y + panel.h - 12);
    ctx.textAlign = "right";
    ctx.fillText("over", panel.x + panel.w - 8, panel.y + panel.h - 12);
    ctx.textAlign = "left";
  }
  ctx.fillStyle = sceneColors.yellow;
  ctx.beginPath();
  ctx.arc(px, panel.y + panel.h * 0.42, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function SpringLab({ active }: SceneProps) {
  const [m, setM] = useState(1.2);
  const [k, setK] = useState(5.1);
  const [c, setC] = useState(1.1);
  const speed = useSettingsStore((state) => state.speed);
  const reduced = useSettingsStore((state) => state.effectiveReducedMotion());
  const params = useMemo(() => ({ m, k, c }), [c, k, m]);
  const curve = useMemo(() => sampleSpring(params), [params]);
  const roots = useMemo(() => springRoots(params), [params]);
  const label = dampingLabel(params);

  const draw = useCallback(
    (ctx: CanvasRenderingContext2D, _space: CoordinateSpace, time: number) => {
      clear(ctx);
      const w = ctx.canvas.clientWidth;
      const h = ctx.canvas.clientHeight;
      const spring: Panel = { x: 26, y: 52, w: w * 0.28, h: h - 104 };
      const graph: Panel = { x: w * 0.36, y: 52, w: w * 0.36, h: h - 104 };
      const plane: Panel = { x: w * 0.77, y: 52, w: w * 0.19, h: h * 0.42 };
      const disc: Panel = { x: w * 0.77, y: h * 0.62, w: w * 0.19, h: h * 0.24 };
      const t = reduced || !active ? 3.8 : (time * 0.72 * speed) % 10;
      const x = springPosition(t, params);
      const top = spring.y + 18;
      const rest = spring.y + spring.h * 0.56;
      const massY = rest + x * 62;

      drawCaption(ctx, "motion, graph, and roots", "bottom");
      drawPanel(ctx, spring);
      ctx.save();
      ctx.strokeStyle = sceneColors.grey;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(spring.x + 24, top);
      ctx.lineTo(spring.x + spring.w - 24, top);
      ctx.stroke();
      drawCoil(ctx, { x: spring.x + spring.w * 0.42, y: top + 8 }, { x: spring.x + spring.w * 0.42, y: massY - 40 });
      drawDamper(ctx, spring.x + spring.w * 0.72, top + 8, massY - 38);
      ctx.fillStyle = sceneColors.blue;
      ctx.fillRect(spring.x + spring.w * 0.3, massY - 36, spring.w * 0.42, 72);
      ctx.strokeStyle = sceneColors.white;
      ctx.strokeRect(spring.x + spring.w * 0.3, massY - 36, spring.w * 0.42, 72);
      ctx.setLineDash([7, 7]);
      ctx.strokeStyle = sceneColors.grey;
      ctx.beginPath();
      ctx.moveTo(spring.x + 20, rest);
      ctx.lineTo(spring.x + spring.w - 20, rest);
      ctx.stroke();
      ctx.restore();

      drawPanel(ctx, graph);
      drawAxes(ctx, graph, tRange, xRange);
      drawCurve(ctx, graph, curve, tRange, xRange, sceneColors.blue, 3);
      const marker = panelPoint(graph, t, springPosition(t, params), tRange, xRange);
      ctx.fillStyle = sceneColors.yellow;
      ctx.beginPath();
      ctx.arc(marker.x, marker.y, 5, 0, Math.PI * 2);
      ctx.fill();

      drawComplexPlane(ctx, plane, roots[0], { reRange: rootRe, imRange: rootIm, title: "roots of mr²+cr+k" });
      drawDiscriminantMap(ctx, disc, m, k, c);
      drawReadoutPanel(ctx, [
        `m = ${m.toFixed(2)}`,
        `k = ${k.toFixed(2)}`,
        `c = ${c.toFixed(2)}`,
        `c² - 4mk = ${(c * c - 4 * m * k).toFixed(2)}`,
        label,
      ]);
    },
    [active, c, curve, k, label, m, params, reduced, roots, speed],
  );
  const ref = useScene(draw, [draw]);

  return (
    <div className="grid gap-3 p-3">
      <canvas ref={ref} className="h-[430px] w-full bg-[var(--bg-scene)]" aria-label="Mass spring damper with roots and displacement curve" />
      <div className="grid gap-3 sm:grid-cols-3">
        <Slider label="m" value={m} min={0.6} max={2.4} step={0.02} formatValue={(value) => value.toFixed(2)} onChange={setM} />
        <Slider label="k" value={k} min={1.5} max={8} step={0.05} formatValue={(value) => value.toFixed(2)} onChange={setK} />
        <Slider label="c" value={c} min={0} max={7} step={0.03} formatValue={(value) => value.toFixed(2)} onChange={setC} />
      </div>
    </div>
  );
}
