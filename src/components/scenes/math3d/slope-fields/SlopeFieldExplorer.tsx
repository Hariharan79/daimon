"use client";

import { useCallback, useMemo, useState } from "react";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { useScene } from "@/lib/engine/scene";
import type { CoordinateSpace } from "@/lib/engine/space";
import type { SceneProps } from "@/content/types";
import { useSettingsStore } from "@/state/settings";
import {
  clear,
  curveColors,
  drawAxes,
  drawCurve,
  drawDot,
  drawPanel,
  drawReadout,
  drawSlopeField,
  inPanel,
  panelPoint,
  pointFromPanel,
  pointerPos,
  type Panel,
  type Pt,
} from "../shared/canvas";
import { traceSlopeSolution } from "../shared/ode";
import { presetLabel, slopeFor, slopePresetOptions, type SlopePreset } from "./presets";

const xRange: [number, number] = [-4, 4];
const yRange: [number, number] = [-3, 3.4];

export function SlopeFieldExplorer({ active }: SceneProps) {
  const [preset, setPreset] = useState<SlopePreset>("linear");
  const [initials, setInitials] = useState<Pt[]>([
    { x: -2.8, y: -1.3 },
    { x: -1, y: 1.6 },
    { x: 1.3, y: 0.2 },
  ]);
  const reduced = useSettingsStore((state) => state.effectiveReducedMotion());
  const speed = useSettingsStore((state) => state.speed);
  const f = useMemo(() => slopeFor(preset), [preset]);
  const curves = useMemo(() => initials.map((p) => traceSlopeSolution(f, p, xRange, yRange, 0.035)), [f, initials]);

  const draw = useCallback(
    (ctx: CanvasRenderingContext2D, _space: CoordinateSpace, time: number) => {
      clear(ctx);
      const panel: Panel = { x: 34, y: 46, w: ctx.canvas.clientWidth - 68, h: ctx.canvas.clientHeight - 92 };
      drawPanel(ctx, panel, "click to drop an initial condition");
      drawAxes(ctx, panel, xRange, yRange);
      drawSlopeField(ctx, panel, f, xRange, yRange, 20);
      const progress = !active || reduced ? 1 : Math.min(1, 0.25 + ((time * speed) % 2.8) / 2.2);
      curves.forEach((curve, index) => {
        const shown = curve.slice(0, Math.max(2, Math.floor(curve.length * progress)));
        drawCurve(ctx, panel, shown, xRange, yRange, curveColors[index % curveColors.length], 3);
      });
      initials.forEach((p, index) => drawDot(ctx, panelPoint(panel, p.x, p.y, xRange, yRange), 5.5, curveColors[index % curveColors.length]));
      drawReadout(ctx, [presetLabel(preset), `${initials.length} solution curves`, "curves share the field, not crossings"]);
    },
    [active, curves, f, initials, preset, reduced, speed],
  );
  const ref = useScene(draw, [draw]);

  return (
    <div className="grid gap-3 p-3">
      <canvas
        ref={ref}
        className="h-[390px] w-full touch-none bg-[var(--bg-scene)]"
        aria-label="Interactive slope field explorer"
        onPointerDown={(event) => {
          const panel = { x: 34, y: 46, w: event.currentTarget.clientWidth - 68, h: event.currentTarget.clientHeight - 92 };
          const px = pointerPos(event.currentTarget, event);
          if (!inPanel(panel, px)) return;
          const p = pointFromPanel(panel, px, xRange, yRange);
          setInitials((items) => [...items.slice(-5), p]);
        }}
      />
      <div className="grid gap-3 sm:grid-cols-[1fr_auto]">
        <SegmentedControl label="Rule" value={preset} options={slopePresetOptions} onChange={setPreset} />
        <button
          type="button"
          className="self-end rounded-md border border-[var(--border)] px-3 py-2 text-sm text-[var(--text)] hover:border-[var(--accent)]"
          onClick={() => setInitials([])}
        >
          Clear ICs
        </button>
      </div>
    </div>
  );
}
