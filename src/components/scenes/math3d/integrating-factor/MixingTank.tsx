"use client";

import { useCallback, useMemo, useState } from "react";
import { Slider } from "@/components/ui/Slider";
import { BLUE, withAlpha } from "@/lib/colors";
import { useScene } from "@/lib/engine/scene";
import type { CoordinateSpace } from "@/lib/engine/space";
import type { SceneProps } from "@/content/types";
import { useSettingsStore } from "@/state/settings";
import { clear, drawAxes, drawCurve, drawPanel, drawReadout, panelPoint, sceneColors, type Panel, type Pt } from "../shared/canvas";

function tankTrace(cIn: number, rIn: number, rOut: number): Pt[] {
  const points: Pt[] = [];
  let amount = 12;
  let volume = 80;
  const dt = 0.04;
  for (let i = 0; i <= 250; i += 1) {
    const t = i * dt;
    points.push({ x: t, y: amount });
    const concentration = amount / Math.max(10, volume);
    amount += dt * (rIn * cIn - rOut * concentration);
    volume = Math.max(20, Math.min(130, volume + dt * (rIn - rOut)));
  }
  return points;
}

export function MixingTank({ active }: SceneProps) {
  const [cIn, setCIn] = useState(0.38);
  const [rIn, setRIn] = useState(5);
  const [rOut, setROut] = useState(5);
  const speed = useSettingsStore((state) => state.speed);
  const reduced = useSettingsStore((state) => state.effectiveReducedMotion());
  const trace = useMemo(() => tankTrace(cIn, rIn, rOut), [cIn, rIn, rOut]);

  const draw = useCallback(
    (ctx: CanvasRenderingContext2D, _space: CoordinateSpace, time: number) => {
      clear(ctx);
      const w = ctx.canvas.clientWidth;
      const h = ctx.canvas.clientHeight;
      const graph: Panel = { x: w * 0.44, y: 48, w: w * 0.51, h: h - 96 };
      const t = reduced || !active ? 10 : (time * 0.75 * speed) % 10;
      const index = Math.min(trace.length - 1, Math.floor((t / 10) * (trace.length - 1)));
      const amount = trace[index]?.y ?? 0;
      const volume = Math.max(20, Math.min(130, 80 + t * (rIn - rOut)));
      const fill = volume / 130;

      ctx.save();
      ctx.font = "13px var(--font-mono)";
      ctx.fillStyle = sceneColors.white;
      ctx.fillText("brine tank", 28, 32);
      ctx.strokeStyle = sceneColors.grey;
      ctx.lineWidth = 4;
      ctx.strokeRect(62, 92, 164, 166);
      ctx.fillStyle = withAlpha(BLUE, 0.16 + Math.min(0.55, amount / 80));
      ctx.fillRect(66, 254 - 158 * fill, 156, 158 * fill);
      ctx.strokeStyle = sceneColors.green;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(20, 86);
      ctx.lineTo(124, 86);
      ctx.lineTo(124, 108);
      ctx.stroke();
      ctx.strokeStyle = sceneColors.red;
      ctx.beginPath();
      ctx.moveTo(226, 232);
      ctx.lineTo(286, 232);
      ctx.stroke();
      ctx.fillStyle = sceneColors.yellow;
      ctx.beginPath();
      ctx.arc(144 + Math.sin(time * 2 * speed) * 30, 190 + Math.cos(time * 1.7 * speed) * 22, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      drawPanel(ctx, graph, "solute amount");
      drawAxes(ctx, graph, [0, 10], [0, 70]);
      drawCurve(ctx, graph, trace, [0, 10], [0, 70], sceneColors.blue, 3);
      const marker = panelPoint(graph, t, amount, [0, 10], [0, 70]);
      ctx.fillStyle = sceneColors.yellow;
      ctx.beginPath();
      ctx.arc(marker.x, marker.y, 5, 0, Math.PI * 2);
      ctx.fill();
      drawReadout(ctx, [`c_in = ${cIn.toFixed(2)}`, `r_in = ${rIn.toFixed(1)}`, `r_out = ${rOut.toFixed(1)}`, `A(t) = ${amount.toFixed(1)}`], 26, h - 104);
    },
    [active, cIn, rIn, rOut, reduced, speed, trace],
  );
  const ref = useScene(draw, [draw]);

  return (
    <div className="grid gap-3 p-3">
      <canvas ref={ref} className="h-[360px] w-full bg-[var(--bg-scene)]" aria-label="Mixing tank simulation" />
      <div className="grid gap-3 sm:grid-cols-3">
        <Slider label="c_{\mathrm{in}}" value={cIn} min={0.05} max={0.8} step={0.01} formatValue={(value) => value.toFixed(2)} onChange={setCIn} />
        <Slider label="r_{\mathrm{in}}" value={rIn} min={2} max={9} step={0.1} formatValue={(value) => value.toFixed(1)} onChange={setRIn} />
        <Slider label="r_{\mathrm{out}}" value={rOut} min={2} max={9} step={0.1} formatValue={(value) => value.toFixed(1)} onChange={setROut} />
      </div>
    </div>
  );
}
