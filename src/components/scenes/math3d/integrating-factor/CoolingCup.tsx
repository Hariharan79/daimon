"use client";

import { useCallback, useMemo, useState } from "react";
import { Slider } from "@/components/ui/Slider";
import { GOLD, GREY_A, RED, withAlpha } from "@/lib/colors";
import { useScene } from "@/lib/engine/scene";
import type { CoordinateSpace } from "@/lib/engine/space";
import type { SceneProps } from "@/content/types";
import { useSettingsStore } from "@/state/settings";
import { clear, drawAxes, drawCurve, drawPanel, drawReadout, panelPoint, sceneColors, type Panel } from "../shared/canvas";
import { coolingTemperature, sampleFunction } from "../shared/ode";

const tRange: [number, number] = [0, 10];
const tempRange: [number, number] = [35, 95];

export function CoolingCup({ active }: SceneProps) {
  const [ambient, setAmbient] = useState(68);
  const [k, setK] = useState(0.32);
  const speed = useSettingsStore((state) => state.speed);
  const reduced = useSettingsStore((state) => state.effectiveReducedMotion());
  const curve = useMemo(() => sampleFunction((t) => coolingTemperature(t, 92, ambient, k), tRange, 220), [ambient, k]);

  const draw = useCallback(
    (ctx: CanvasRenderingContext2D, _space: CoordinateSpace, time: number) => {
      clear(ctx);
      const w = ctx.canvas.clientWidth;
      const h = ctx.canvas.clientHeight;
      const graph: Panel = { x: w * 0.42, y: 48, w: w * 0.52, h: h - 96 };
      const t = reduced || !active ? 8 : (time * 0.8 * speed) % 10;
      const temp = coolingTemperature(t, 92, ambient, k);
      const warm = Math.max(0, Math.min(1, (temp - ambient) / Math.max(1, 92 - ambient)));

      ctx.save();
      ctx.font = "13px var(--font-mono)";
      ctx.fillStyle = sceneColors.white;
      ctx.fillText("Newton cooling cup", 28, 32);
      ctx.fillStyle = withAlpha(RED, 0.18 + warm * 0.45);
      ctx.beginPath();
      ctx.roundRect(56, 112, 150, 126, 18);
      ctx.fill();
      ctx.strokeStyle = sceneColors.grey;
      ctx.lineWidth = 4;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(210, 166, 30, -Math.PI / 2, Math.PI / 2);
      ctx.stroke();
      ctx.fillStyle = withAlpha(GOLD, 0.45 + warm * 0.35);
      ctx.fillRect(72, 132 + (1 - warm) * 18, 118, 84 - (1 - warm) * 18);
      for (let i = 0; i < 3; i += 1) {
        const x = 88 + i * 38;
        const y = 92 - ((time * (0.6 + i * 0.12) * speed) % 32);
        ctx.strokeStyle = withAlpha(GREY_A, 0.2 + warm * 0.45);
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(x, y + 18);
        ctx.bezierCurveTo(x - 10, y + 4, x + 12, y - 8, x, y - 22);
        ctx.stroke();
      }
      ctx.restore();

      drawPanel(ctx, graph, "T(t)");
      drawAxes(ctx, graph, tRange, tempRange);
      const a = panelPoint(graph, tRange[0], ambient, tRange, tempRange);
      const b = panelPoint(graph, tRange[1], ambient, tRange, tempRange);
      ctx.save();
      ctx.setLineDash([8, 8]);
      ctx.strokeStyle = sceneColors.grey;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
      ctx.restore();
      drawCurve(ctx, graph, curve, tRange, tempRange, sceneColors.blue, 3);
      const marker = panelPoint(graph, t, temp, tRange, tempRange);
      ctx.fillStyle = sceneColors.yellow;
      ctx.beginPath();
      ctx.arc(marker.x, marker.y, 5, 0, Math.PI * 2);
      ctx.fill();
      drawReadout(ctx, [`T_amb = ${ambient.toFixed(0)}°`, `k = ${k.toFixed(2)}`, `T(${t.toFixed(1)}) = ${temp.toFixed(1)}°`], 26, h - 82);
    },
    [active, ambient, curve, k, reduced, speed],
  );
  const ref = useScene(draw, [draw]);

  return (
    <div className="grid gap-3 p-3">
      <canvas ref={ref} className="h-[350px] w-full bg-[var(--bg-scene)]" aria-label="Newton cooling cup simulation" />
      <div className="grid gap-3 sm:grid-cols-2">
        <Slider label="T_{\mathrm{amb}}" value={ambient} min={45} max={82} step={1} formatValue={(value) => `${value.toFixed(0)}°`} onChange={setAmbient} />
        <Slider label="k" value={k} min={0.08} max={0.8} step={0.01} formatValue={(value) => value.toFixed(2)} onChange={setK} />
      </div>
    </div>
  );
}
