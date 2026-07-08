"use client";

import { useCallback, useState } from "react";
import { Slider } from "@/components/ui/Slider";
import { useScene } from "@/lib/engine/scene";
import type { CoordinateSpace } from "@/lib/engine/space";
import { drawReadout, drawSceneBase, sceneColors } from "../shared/canvas";

function project(x: number, y: number, z: number, cx: number, cy: number) {
  return { x: cx + x * 74, y: cy + y * 36 - z * 70 };
}

export function StokesMorph() {
  const [bulge, setBulge] = useState(0.35);
  const draw = useCallback(
    (ctx: CanvasRenderingContext2D, space: CoordinateSpace) => {
      drawSceneBase(ctx, space, 0.5);
      const cx = ctx.canvas.clientWidth / 2;
      const cy = ctx.canvas.clientHeight * 0.58;
      const rings = 7;
      for (let r = 1; r >= 0; r -= 1 / rings) {
        ctx.beginPath();
        for (let i = 0; i <= 120; i += 1) {
          const theta = (Math.PI * 2 * i) / 120;
          const z = bulge * (1 - r * r);
          const p = project(r * Math.cos(theta), r * Math.sin(theta), z, cx, cy);
          if (i === 0) ctx.moveTo(p.x, p.y);
          else ctx.lineTo(p.x, p.y);
        }
        ctx.strokeStyle = r > 0.98 ? sceneColors.green : sceneColors.blue;
        ctx.globalAlpha = r > 0.98 ? 1 : 0.35;
        ctx.lineWidth = r > 0.98 ? 5 : 1.5;
        ctx.stroke();
      }
      for (let theta = 0; theta < Math.PI * 2; theta += Math.PI / 10) {
        ctx.beginPath();
        for (let s = 0; s <= 1; s += 0.05) {
          const z = bulge * (1 - s * s);
          const p = project(s * Math.cos(theta), s * Math.sin(theta), z, cx, cy);
          if (s === 0) ctx.moveTo(p.x, p.y);
          else ctx.lineTo(p.x, p.y);
        }
        ctx.strokeStyle = sceneColors.greyDim;
        ctx.globalAlpha = 0.5;
        ctx.lineWidth = 1;
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
      ctx.fillStyle = sceneColors.yellow;
      ctx.font = "13px var(--font-mono)";
      ctx.fillText("same boundary C", cx - 54, cy + 56);
      drawReadout(ctx, [`bulge = ${bulge.toFixed(2)}`, "∫∫ curl·dS = 6.283", "unchanged while surface morphs"]);
    },
    [bulge],
  );
  const ref = useScene(draw, [draw]);

  return (
    <div className="grid gap-3 p-3">
      <canvas ref={ref} className="h-[350px] w-full bg-[var(--bg-scene)]" aria-label="Stokes theorem morphing surface" />
      <Slider label="Bulge height" value={bulge} min={0} max={1.35} step={0.01} formatValue={(value) => value.toFixed(2)} onChange={setBulge} />
    </div>
  );
}

