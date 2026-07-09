"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import type { PointerEvent } from "react";
import { useScene } from "@/lib/engine/scene";
import type { CoordinateSpace } from "@/lib/engine/space";
import type { Complex } from "@/lib/math/complex";
import { useSettingsStore } from "@/state/settings";
import { clear, drawAxes, drawCurve, drawPanel, drawReadout, inPanel, panelPoint, pointerPos, sceneColors, type Panel, type Pt } from "../shared/canvas";
import { sampleFunction } from "../shared/ode";
import { classifyRoot, drawComplexPlane, pointToComplex } from "../shared/ComplexPlane";

const reRange: [number, number] = [-1.4, 1.2];
const imRange: [number, number] = [-4, 4];
const tRange: [number, number] = [0, 8];
const yRange: [number, number] = [-4.2, 4.2];

function bounded(points: Pt[]): Pt[] {
  return points.map((p) => (Math.abs(p.y) > 4.5 ? { x: p.x, y: Number.NaN } : p));
}

export function RootDragger() {
  const [root, setRoot] = useState<Complex>({ re: -0.22, im: 1.45 });
  const dragging = useRef(false);
  const reduced = useSettingsStore((state) => state.effectiveReducedMotion());
  const speed = useSettingsStore((state) => state.speed);
  const curve = useMemo(
    () => bounded(sampleFunction((t) => Math.exp(root.re * t) * Math.cos(root.im * t), tRange, 320)),
    [root],
  );
  const upper = useMemo(() => bounded(sampleFunction((t) => Math.exp(root.re * t), tRange, 200)), [root.re]);
  const lower = useMemo(() => bounded(sampleFunction((t) => -Math.exp(root.re * t), tRange, 200)), [root.re]);

  const updateRoot = (canvas: HTMLCanvasElement, event: PointerEvent<HTMLCanvasElement>) => {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    const plane: Panel = { x: 30, y: 54, w: w * 0.38, h: h - 108 };
    const px = pointerPos(canvas, event);
    if (!inPanel(plane, px)) return;
    const next = pointToComplex(plane, px, reRange, imRange);
    setRoot({ re: Math.max(reRange[0], Math.min(reRange[1], next.re)), im: Math.abs(next.im) < 0.08 ? 0 : Math.max(imRange[0], Math.min(imRange[1], next.im)) });
  };

  const draw = useCallback(
    (ctx: CanvasRenderingContext2D, _space: CoordinateSpace, time: number) => {
      clear(ctx);
      const w = ctx.canvas.clientWidth;
      const h = ctx.canvas.clientHeight;
      const plane: Panel = { x: 30, y: 54, w: w * 0.38, h: h - 108 };
      const graph: Panel = { x: w * 0.52, y: 54, w: w * 0.43, h: h - 108 };
      drawComplexPlane(ctx, plane, root, { reRange, imRange, title: "drag r = α + βi" });
      drawPanel(ctx, graph, "y(t)=e^{αt}cos(βt)");
      drawAxes(ctx, graph, tRange, yRange);
      drawCurve(ctx, graph, upper, tRange, yRange, sceneColors.grey, 1.8, [7, 7]);
      drawCurve(ctx, graph, lower, tRange, yRange, sceneColors.grey, 1.8, [7, 7]);
      drawCurve(ctx, graph, curve, tRange, yRange, sceneColors.blue, 3.4);
      const t = reduced ? 5.5 : (time * 0.7 * speed) % 8;
      const y = Math.exp(root.re * t) * Math.cos(root.im * t);
      if (Math.abs(y) < 4.2) {
        const marker = panelPoint(graph, t, y, tRange, yRange);
        ctx.fillStyle = sceneColors.yellow;
        ctx.beginPath();
        ctx.arc(marker.x, marker.y, 5, 0, Math.PI * 2);
        ctx.fill();
      }
      drawReadout(ctx, [`α = ${root.re.toFixed(3)}`, `β = ${root.im.toFixed(3)}`, classifyRoot(root), root.re < -0.04 ? "decaying envelope" : root.re > 0.04 ? "growing envelope" : "neutral envelope"]);
    },
    [curve, lower, reduced, root, speed, upper],
  );
  const ref = useScene(draw, [draw]);

  return (
    <div className="grid gap-3 p-3">
      <canvas
        ref={ref}
        className="h-[410px] w-full touch-none bg-[var(--bg-scene)]"
        aria-label="Complex root dragger linked to time-domain behavior"
        onPointerDown={(event) => {
          dragging.current = true;
          event.currentTarget.setPointerCapture(event.pointerId);
          updateRoot(event.currentTarget, event);
        }}
        onPointerMove={(event) => {
          if (!dragging.current || event.buttons !== 1) return;
          updateRoot(event.currentTarget, event);
        }}
        onPointerUp={() => {
          dragging.current = false;
        }}
      />
    </div>
  );
}
