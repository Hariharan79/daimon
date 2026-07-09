"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Slider } from "@/components/ui/Slider";
import type { SceneProps } from "@/content/types";
import { useScene } from "@/lib/engine/scene";
import type { CoordinateSpace } from "@/lib/engine/space";
import { useSettingsStore } from "@/state/settings";
import {
  clear,
  drawArrowPx,
  drawAxes,
  drawCurve,
  drawDot,
  drawPanel,
  drawReadout,
  panelPoint,
  sceneColors,
  type Panel,
  type Pt,
} from "../shared/canvas";
import { resonanceAmplitude, simulateDriven } from "../shared/systems";

const omega0 = 2;
const tRange: [number, number] = [0, 18];
const baseYRange: [number, number] = [-4.8, 4.8];
const wRange: [number, number] = [0.4, 3.6];
const ampRange: [number, number] = [0, 5];

function finiteAmplitude(omega: number, c: number): number {
  const value = resonanceAmplitude(omega, c);
  return Number.isFinite(value) ? Math.min(ampRange[1], value) : ampRange[1];
}

function finiteResponse(points: Pt[]): Pt[] {
  return points.map((p) => ({ x: p.x, y: Number.isFinite(p.y) ? p.y : 0 }));
}

function drawDrivenSpring(ctx: CanvasRenderingContext2D, panel: Panel, x: number, force: number): void {
  drawPanel(ctx, panel, "driven spring");
  const anchor = panel.y + 28;
  const rest = panel.y + panel.h * 0.54;
  const y = rest + x * 34;
  ctx.save();
  ctx.strokeStyle = sceneColors.grey;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(panel.x + 24, anchor);
  ctx.lineTo(panel.x + panel.w - 24, anchor);
  ctx.stroke();
  ctx.strokeStyle = sceneColors.blue;
  ctx.lineWidth = 3;
  ctx.beginPath();
  for (let i = 0; i <= 180; i += 1) {
    const u = i / 180;
    const px = panel.x + panel.w * 0.43 + Math.sin(u * Math.PI * 18) * 15;
    const py = anchor + 10 + u * (y - anchor - 46);
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.stroke();
  ctx.fillStyle = sceneColors.blue;
  ctx.fillRect(panel.x + panel.w * 0.29, y - 30, panel.w * 0.4, 60);
  drawArrowPx(ctx, { x: panel.x + panel.w * 0.78, y }, { x: panel.x + panel.w * 0.78 + force * 42, y }, sceneColors.yellow, 3);
  ctx.restore();
}

export function ResonanceLab({ active }: SceneProps) {
  const [omega, setOmega] = useState(1.35);
  const [c, setC] = useState(0.18);
  const [dots, setDots] = useState<Pt[]>([]);
  const [sweeping, setSweeping] = useState(false);
  const speed = useSettingsStore((state) => state.speed);
  const reduced = useSettingsStore((state) => state.effectiveReducedMotion());
  const response = useMemo(() => finiteResponse(simulateDriven(omega, c)), [c, omega]);
  const yRange = useMemo<[number, number]>(() => {
    const peak = Math.max(baseYRange[1], ...response.map((point) => Math.abs(point.y)));
    const bound = Math.min(18, Math.max(baseYRange[1], Math.ceil(peak * 1.15)));
    return [-bound, bound];
  }, [response]);
  const resonanceCurve = useMemo(
    () =>
      Array.from({ length: 180 }, (_, index) => {
        const w = wRange[0] + ((wRange[1] - wRange[0]) * index) / 179;
        return { x: w, y: finiteAmplitude(w, c) };
      }),
    [c],
  );

  useEffect(() => {
    if (!sweeping) return;
    let i = 0;
    const id = window.setInterval(() => {
      const w = wRange[0] + ((wRange[1] - wRange[0]) * i) / 34;
      setDots((current) => [...current, { x: w, y: finiteAmplitude(w, c) }].slice(-80));
      i += 1;
      if (i > 34) setSweeping(false);
    }, reduced ? 12 : 55 / speed);
    return () => window.clearInterval(id);
  }, [c, reduced, speed, sweeping]);

  const draw = useCallback(
    (ctx: CanvasRenderingContext2D, _space: CoordinateSpace, time: number) => {
      clear(ctx);
      const w = ctx.canvas.clientWidth;
      const h = ctx.canvas.clientHeight;
      const spring: Panel = { x: 28, y: 54, w: w * 0.25, h: h - 102 };
      const graph: Panel = { x: w * 0.35, y: 54, w: w * 0.31, h: h - 102 };
      const amp: Panel = { x: w * 0.72, y: 54, w: w * 0.24, h: h - 102 };
      const t = reduced || !active ? 10 : (time * 0.95 * speed) % 18;
      const value = response[Math.min(response.length - 1, Math.floor((t / 18) * (response.length - 1)))]?.y ?? 0;
      const springValue = Math.max(baseYRange[0], Math.min(baseYRange[1], value));
      const resonant = c < 0.03 && Math.abs(omega - omega0) < 0.04;

      drawDrivenSpring(ctx, spring, springValue, Math.cos(omega * t));
      drawPanel(ctx, graph, "x(t)");
      drawAxes(ctx, graph, tRange, yRange);
      drawCurve(ctx, graph, response, tRange, yRange, sceneColors.blue, 3);
      if (resonant) {
        const env = Array.from({ length: 100 }, (_, index) => {
          const tt = (18 * index) / 99;
          return { x: tt, y: Math.min(yRange[1] * 0.94, 0.25 * tt) };
        });
        drawCurve(ctx, graph, env, tRange, yRange, sceneColors.yellow, 2, [7, 7]);
        drawCurve(ctx, graph, env.map((p) => ({ x: p.x, y: -p.y })), tRange, yRange, sceneColors.yellow, 2, [7, 7]);
      }
      const marker = panelPoint(graph, t, value, tRange, yRange);
      drawDot(ctx, marker, 5, sceneColors.yellow);

      drawPanel(ctx, amp, "amplitude vs ω");
      drawAxes(ctx, amp, wRange, ampRange);
      drawCurve(ctx, amp, resonanceCurve, wRange, ampRange, sceneColors.green, 2.8);
      const natural = panelPoint(amp, omega0, 0, wRange, ampRange);
      ctx.strokeStyle = sceneColors.yellow;
      ctx.setLineDash([6, 6]);
      ctx.beginPath();
      ctx.moveTo(natural.x, amp.y);
      ctx.lineTo(natural.x, amp.y + amp.h);
      ctx.stroke();
      ctx.setLineDash([]);
      dots.forEach((dot) => drawDot(ctx, panelPoint(amp, dot.x, dot.y, wRange, ampRange), 4, sceneColors.blue));
      drawDot(ctx, panelPoint(amp, omega, finiteAmplitude(omega, c), wRange, ampRange), 6, sceneColors.yellow);
      drawReadout(ctx, [
        `ω = ${omega.toFixed(3)}   ω0 = ${omega0.toFixed(3)}`,
        `c = ${c.toFixed(3)}`,
        resonant ? "pure resonance: t envelope" : c < 0.25 ? "sharp practical peak" : "damping broadens the hump",
      ]);
    },
    [active, c, dots, omega, reduced, resonanceCurve, response, speed, yRange],
  );
  const ref = useScene(draw, [draw]);

  return (
    <div className="grid gap-3 p-3">
      <canvas ref={ref} className="h-[430px] w-full bg-[var(--bg-scene)]" aria-label="Driven spring resonance lab" />
      <div className="grid gap-3 sm:grid-cols-[1fr_1fr_auto_auto] sm:items-end">
        <Slider label="\omega" value={omega} min={wRange[0]} max={wRange[1]} step={0.01} formatValue={(value) => value.toFixed(2)} onChange={setOmega} />
        <Slider label="c" value={c} min={0} max={1.2} step={0.01} formatValue={(value) => value.toFixed(2)} onChange={setC} />
        <button
          type="button"
          className="inline-flex h-10 items-center justify-center rounded-md border border-[var(--border)] px-4 font-medium text-[var(--text)] transition hover:border-[var(--accent)]"
          onClick={() => setDots((current) => [...current, { x: omega, y: finiteAmplitude(omega, c) }])}
        >
          Add dot
        </button>
        <button
          type="button"
          className="inline-flex h-10 items-center justify-center rounded-md border border-[var(--border)] bg-[var(--accent)] px-4 font-medium text-[var(--bg-page)] transition hover:brightness-110"
          onClick={() => setSweeping(true)}
        >
          Sweep
        </button>
      </div>
    </div>
  );
}
