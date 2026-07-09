"use client";

import { useCallback, useMemo, useState } from "react";
import { Slider } from "@/components/ui/Slider";
import { useScene } from "@/lib/engine/scene";
import type { CoordinateSpace } from "@/lib/engine/space";
import type { SceneProps } from "@/content/types";
import { useSettingsStore } from "@/state/settings";
import {
  clear,
  curveColors,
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

type Hover = "zero" | "capacity" | null;
const fRange: [number, number] = [-2.6, 2.6];

function f(y: number, k: number, m: number): number {
  return k * y * (1 - y / m);
}

function trace(y0: number, k: number, m: number): Pt[] {
  const points: Pt[] = [];
  let y = y0;
  const dt = 0.04;
  for (let i = 0; i <= 210; i += 1) {
    const t = i * dt;
    points.push({ x: t, y });
    y += dt * f(y, k, m);
    y = Math.max(-1.8 * m, Math.min(2.3 * m, y));
  }
  return points;
}

export function PhaseLinePortrait({ active }: SceneProps) {
  const [k, setK] = useState(0.7);
  const [m, setM] = useState(3.2);
  const [hover, setHover] = useState<Hover>(null);
  const speed = useSettingsStore((state) => state.speed);
  const reduced = useSettingsStore((state) => state.effectiveReducedMotion());
  const yRange = useMemo<[number, number]>(() => [-0.8 * m, 1.65 * m], [m]);
  const seeds = useMemo(() => [-0.45 * m, 0, 0.18 * m, 0.55 * m, m, 1.35 * m].map((y0) => trace(y0, k, m)), [k, m]);

  const draw = useCallback(
    (ctx: CanvasRenderingContext2D, _space: CoordinateSpace, time: number) => {
      clear(ctx);
      const w = ctx.canvas.clientWidth;
      const h = ctx.canvas.clientHeight;
      const left: Panel = { x: 30, y: 54, w: w * 0.31, h: h - 106 };
      const mid: Panel = { x: w * 0.42, y: 54, w: w * 0.16, h: h - 106 };
      const right: Panel = { x: w * 0.65, y: 54, w: w * 0.31, h: h - 106 };
      const tProgress = reduced || !active ? 1 : ((time * 0.22 * speed) % 1);

      drawPanel(ctx, left, "f(y) vs y");
      drawAxes(ctx, left, yRange, fRange);
      const curve = Array.from({ length: 180 }, (_, i) => {
        const y = yRange[0] + ((yRange[1] - yRange[0]) * i) / 179;
        return { x: y, y: f(y, k, m) };
      });
      drawCurve(ctx, left, curve, yRange, fRange, sceneColors.blue, 3);
      const zeroDot = panelPoint(left, 0, 0, yRange, fRange);
      const mDot = panelPoint(left, m, 0, yRange, fRange);
      drawDot(ctx, zeroDot, hover === "zero" ? 8 : 6, sceneColors.red, false);
      drawDot(ctx, mDot, hover === "capacity" ? 8 : 6, sceneColors.green);

      drawPanel(ctx, mid, "phase line");
      const x = mid.x + mid.w / 2;
      const y0 = panelPoint(mid, 0, 0, [0, 1], yRange).y;
      const yM = panelPoint(mid, 0, m, [0, 1], yRange).y;
      ctx.strokeStyle = sceneColors.grey;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x, mid.y + mid.h);
      ctx.lineTo(x, mid.y);
      ctx.stroke();
      for (let y = yRange[0] + 0.3; y <= yRange[1]; y += m / 4) {
        const p = panelPoint(mid, 0, y, [0, 1], yRange);
        const dir = f(y, k, m) >= 0 ? -1 : 1;
        drawArrowPx(ctx, { x, y: p.y + 18 * dir }, { x, y: p.y - 18 * dir }, f(y, k, m) >= 0 ? sceneColors.green : sceneColors.red, 2);
      }
      drawDot(ctx, { x, y: y0 }, hover === "zero" ? 8 : 6, sceneColors.red, false);
      drawDot(ctx, { x, y: yM }, hover === "capacity" ? 8 : 6, sceneColors.green);

      drawPanel(ctx, right, "solutions y(t)");
      drawAxes(ctx, right, [0, 8.4], yRange);
      seeds.forEach((path, index) => {
        const shown = path.slice(0, Math.max(2, Math.floor(path.length * tProgress)));
        const special = (index === 1 && hover === "zero") || (index === 4 && hover === "capacity");
        drawCurve(ctx, right, shown, [0, 8.4], yRange, curveColors[index % curveColors.length], special ? 5 : 2.6);
      });
      drawReadout(ctx, [`f(y)=k y(1-y/M)`, `k = ${k.toFixed(3)}`, `M = ${m.toFixed(3)}`, hover === "capacity" ? "M is stable" : hover === "zero" ? "0 is unstable" : "hover an equilibrium"]);
    },
    [active, hover, k, m, reduced, seeds, speed, yRange],
  );
  const ref = useScene(draw, [draw]);

  return (
    <div className="grid gap-3 p-3">
      <canvas
        ref={ref}
        className="h-[390px] w-full touch-none bg-[var(--bg-scene)]"
        aria-label="Logistic phase line and solution portrait"
        onPointerMove={(event) => {
          const w = event.currentTarget.clientWidth;
          const h = event.currentTarget.clientHeight;
          const left = { x: 30, y: 54, w: w * 0.31, h: h - 106 };
          const mid = { x: w * 0.42, y: 54, w: w * 0.16, h: h - 106 };
          const px = pointerPos(event.currentTarget, event);
          const panel = inPanel(left, px) ? left : inPanel(mid, px) ? mid : null;
          if (!panel) {
            setHover(null);
            return;
          }
          const p = pointFromPanel(panel, px, panel === left ? yRange : [0, 1], yRange);
          if (Math.abs(p.y) < 0.14 * m || (panel === left && Math.abs(p.x) < 0.14 * m)) setHover("zero");
          else if (Math.abs(p.y - m) < 0.14 * m || (panel === left && Math.abs(p.x - m) < 0.14 * m)) setHover("capacity");
          else setHover(null);
        }}
        onPointerLeave={() => setHover(null)}
      />
      <div className="grid gap-3 sm:grid-cols-2">
        <Slider label="k" value={k} min={0.2} max={1.4} step={0.01} formatValue={(value) => value.toFixed(2)} onChange={setK} />
        <Slider label="M" value={m} min={1.6} max={5.2} step={0.05} formatValue={(value) => value.toFixed(2)} onChange={setM} />
      </div>
    </div>
  );
}
