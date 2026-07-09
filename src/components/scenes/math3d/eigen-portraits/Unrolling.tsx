"use client";

import { useCallback, useMemo, useState } from "react";
import { Slider } from "@/components/ui/Slider";
import type { SceneProps } from "@/content/types";
import { useScene } from "@/lib/engine/scene";
import type { CoordinateSpace } from "@/lib/engine/space";
import { useSettingsStore } from "@/state/settings";
import { clear, drawArrowPx, drawCaption, drawPanel, drawReadoutPanel, sceneColors, type Panel } from "../shared/canvas";

export function Unrolling({ active }: SceneProps) {
  const [b, setB] = useState(0.8);
  const [c, setC] = useState(2.4);
  const speed = useSettingsStore((state) => state.speed);
  const reduced = useSettingsStore((state) => state.effectiveReducedMotion());
  const matrixLines = useMemo(() => [`x₁′ = x₂`, `x₂′ = -${c.toFixed(1)}x₁ - ${b.toFixed(1)}x₂`], [b, c]);

  const draw = useCallback(
    (ctx: CanvasRenderingContext2D, _space: CoordinateSpace, time: number) => {
      clear(ctx);
      const w = ctx.canvas.clientWidth;
      const h = ctx.canvas.clientHeight;
      const left: Panel = { x: 34, y: 66, w: w * 0.36, h: h * 0.52 };
      const right: Panel = { x: w * 0.58, y: 66, w: w * 0.34, h: h * 0.52 };
      const p = reduced || !active ? 1 : Math.min(1, ((time * speed) % 3) / 2.2);
      drawCaption(ctx, "second order -> first order system", "bottom");
      drawPanel(ctx, left);
      drawPanel(ctx, right);
      ctx.save();
      ctx.font = "22px var(--font-mono)";
      ctx.fillStyle = sceneColors.white;
      ctx.fillText("y″ + b y′ + c y = 0", left.x + 24, left.y + left.h * 0.45);
      ctx.globalAlpha = p;
      ctx.fillStyle = sceneColors.blue;
      ctx.fillText("x₁ = y", right.x + 28, right.y + 62);
      ctx.fillText("x₂ = y′", right.x + 28, right.y + 110);
      ctx.fillStyle = sceneColors.white;
      matrixLines.forEach((line, index) => ctx.fillText(line, right.x + 28, right.y + 178 + index * 46));
      ctx.globalAlpha = 1;
      drawArrowPx(ctx, { x: left.x + left.w + 18, y: left.y + left.h * 0.5 }, { x: right.x - 18, y: right.y + right.h * 0.5 }, sceneColors.yellow, 3);
      ctx.restore();
      drawReadoutPanel(ctx, [`A = [[0, 1], [-c, -b]]`, `trace = ${(-b).toFixed(3)}`, `det = ${c.toFixed(3)}`]);
    },
    [active, b, c, matrixLines, reduced, speed],
  );
  const ref = useScene(draw, [draw]);

  return (
    <div className="grid gap-3 p-3">
      <canvas ref={ref} className="h-[330px] w-full bg-[var(--bg-scene)]" aria-label="Second order equation unrolling into a first order system" />
      <div className="grid gap-3 sm:grid-cols-2">
        <Slider label="b" value={b} min={-1.4} max={2.4} step={0.05} formatValue={(value) => value.toFixed(2)} onChange={setB} />
        <Slider label="c" value={c} min={0.2} max={5} step={0.05} formatValue={(value) => value.toFixed(2)} onChange={setC} />
      </div>
    </div>
  );
}
