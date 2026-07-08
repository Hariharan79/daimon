"use client";

import { useCallback, useMemo, useState } from "react";
import { Slider } from "@/components/ui/Slider";
import { useScene } from "@/lib/engine/scene";
import { clear, drawAxes, drawCaption, drawCurve, drawPanel, drawReadoutPanel, sceneColors, type Panel } from "../shared/canvas";
import { sampleFunction } from "../shared/ode";

const tRange: [number, number] = [0, 8];
const yRange: [number, number] = [-3.2, 3.2];
const y1 = (t: number) => Math.exp(-0.16 * t) * Math.cos(1.2 * t);
const y2 = (t: number) => Math.exp(-0.16 * t) * Math.sin(1.2 * t);

export function BasisMixer() {
  const [c1, setC1] = useState(1.1);
  const [c2, setC2] = useState(-0.8);
  const basis1 = useMemo(() => sampleFunction(y1, tRange, 240), []);
  const basis2 = useMemo(() => sampleFunction(y2, tRange, 240), []);
  const mix = useMemo(() => sampleFunction((t) => c1 * y1(t) + c2 * y2(t), tRange, 240), [c1, c2]);

  const draw = useCallback(
    (ctx: CanvasRenderingContext2D) => {
      clear(ctx);
      const panel: Panel = { x: 42, y: 50, w: ctx.canvas.clientWidth - 84, h: ctx.canvas.clientHeight - 100 };
      drawCaption(ctx, "basis curves span the family", "bottom");
      drawPanel(ctx, panel);
      drawAxes(ctx, panel, tRange, yRange);
      drawCurve(ctx, panel, basis1, tRange, yRange, sceneColors.grey, 2, [8, 8]);
      drawCurve(ctx, panel, basis2, tRange, yRange, sceneColors.grey, 2, [3, 7]);
      drawCurve(ctx, panel, mix, tRange, yRange, sceneColors.blue, 4);
      drawReadoutPanel(ctx, [`c1 = ${c1.toFixed(2)}`, `c2 = ${c2.toFixed(2)}`, "y = c1 y1 + c2 y2"]);
    },
    [basis1, basis2, c1, c2, mix],
  );
  const ref = useScene(draw, [draw]);

  return (
    <div className="grid gap-3 p-3">
      <canvas ref={ref} className="h-[340px] w-full bg-[var(--bg-scene)]" aria-label="Basis solution mixer" />
      <div className="grid gap-3 sm:grid-cols-2">
        <Slider label="c_1" value={c1} min={-2} max={2} step={0.01} formatValue={(value) => value.toFixed(2)} onChange={setC1} />
        <Slider label="c_2" value={c2} min={-2} max={2} step={0.01} formatValue={(value) => value.toFixed(2)} onChange={setC2} />
      </div>
    </div>
  );
}
