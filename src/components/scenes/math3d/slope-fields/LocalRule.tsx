"use client";

import { useCallback, useRef, useState } from "react";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { useScene } from "@/lib/engine/scene";
import type { CoordinateSpace } from "@/lib/engine/space";
import type { SceneProps } from "@/content/types";
import { useSettingsStore } from "@/state/settings";
import {
  clear,
  drawArrowPx,
  drawAxes,
  drawDot,
  drawPanel,
  drawReadout,
  easedPulse,
  inPanel,
  panelPoint,
  pointFromPanel,
  pointerPos,
  sceneColors,
  type Panel,
} from "../shared/canvas";
import { presetLabel, slopeFor, slopePresetOptions, type SlopePreset } from "./presets";

const xRange: [number, number] = [-3.5, 3.5];
const yRange: [number, number] = [-2.8, 3.2];

export function LocalRule({ active }: SceneProps) {
  const [preset, setPreset] = useState<SlopePreset>("linear");
  const [point, setPoint] = useState({ x: -0.8, y: 1.1 });
  const dragging = useRef(false);
  const speed = useSettingsStore((state) => state.speed);
  const reduced = useSettingsStore((state) => state.effectiveReducedMotion());

  const draw = useCallback(
    (ctx: CanvasRenderingContext2D, _space: CoordinateSpace, time: number) => {
      clear(ctx);
      const panel: Panel = { x: 34, y: 46, w: ctx.canvas.clientWidth - 68, h: ctx.canvas.clientHeight - 92 };
      const f = slopeFor(preset);
      const slope = f(point.x, point.y);
      const angle = Math.atan(slope);
      const center = panelPoint(panel, point.x, point.y, xRange, yRange);
      const length = 76 + (active && !reduced ? easedPulse(time * 0.7, speed) * 10 : 0);
      const dx = Math.cos(angle) * length;
      const dy = -Math.sin(angle) * length;

      drawPanel(ctx, panel, "local slope rule");
      drawAxes(ctx, panel, xRange, yRange);
      ctx.save();
      ctx.strokeStyle = sceneColors.greyDim;
      ctx.globalAlpha = 0.35;
      for (let x = Math.ceil(xRange[0]); x <= xRange[1]; x += 1) {
        const a = panelPoint(panel, x, yRange[0], xRange, yRange);
        const b = panelPoint(panel, x, yRange[1], xRange, yRange);
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }
      for (let y = Math.ceil(yRange[0]); y <= yRange[1]; y += 1) {
        const a = panelPoint(panel, xRange[0], y, xRange, yRange);
        const b = panelPoint(panel, xRange[1], y, xRange, yRange);
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }
      ctx.restore();

      drawArrowPx(ctx, { x: center.x - dx / 2, y: center.y - dy / 2 }, { x: center.x + dx / 2, y: center.y + dy / 2 }, sceneColors.yellow, 4);
      drawDot(ctx, center, 8, sceneColors.blue);
      drawReadout(ctx, [presetLabel(preset), `point = (${point.x.toFixed(3)}, ${point.y.toFixed(3)})`, `required slope = ${slope.toFixed(3)}`]);
    },
    [active, point, preset, reduced, speed],
  );
  const ref = useScene(draw, [draw]);

  return (
    <div className="grid gap-3 p-3">
      <canvas
        ref={ref}
        className="h-[340px] w-full touch-none bg-[var(--bg-scene)]"
        aria-label="Draggable point with its local differential-equation slope"
        onPointerDown={(event) => {
          const panel = { x: 34, y: 46, w: event.currentTarget.clientWidth - 68, h: event.currentTarget.clientHeight - 92 };
          const px = pointerPos(event.currentTarget, event);
          if (!inPanel(panel, px)) return;
          dragging.current = true;
          event.currentTarget.setPointerCapture(event.pointerId);
          setPoint(pointFromPanel(panel, px, xRange, yRange));
        }}
        onPointerMove={(event) => {
          if (!dragging.current || event.buttons !== 1) return;
          const panel = { x: 34, y: 46, w: event.currentTarget.clientWidth - 68, h: event.currentTarget.clientHeight - 92 };
          const p = pointFromPanel(panel, pointerPos(event.currentTarget, event), xRange, yRange);
          setPoint({ x: Math.max(xRange[0], Math.min(xRange[1], p.x)), y: Math.max(yRange[0], Math.min(yRange[1], p.y)) });
        }}
        onPointerUp={() => {
          dragging.current = false;
        }}
      />
      <SegmentedControl label="Rule" value={preset} options={slopePresetOptions} onChange={setPreset} />
    </div>
  );
}
