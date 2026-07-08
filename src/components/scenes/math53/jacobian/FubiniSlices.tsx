"use client";

import { useCallback, useState } from "react";
import { PlayButton } from "@/components/ui/PlayButton";
import { Slider } from "@/components/ui/Slider";
import { useScene } from "@/lib/engine/scene";
import type { CoordinateSpace } from "@/lib/engine/space";
import type { SceneProps } from "@/content/types";
import { useSettingsStore } from "@/state/settings";
import { drawReadout, drawSceneBase, sceneColors } from "../shared/canvas";

function height(x: number, y: number): number {
  return 0.45 + 0.9 * Math.exp(-0.32 * ((x - 0.4) ** 2 + (y + 0.3) ** 2)) + 0.18 * Math.cos(x - y);
}

function project(x: number, y: number, z: number, cx: number, cy: number) {
  return { x: cx + 46 * (x - y), y: cy + 24 * (x + y) - 44 * z };
}

export function FubiniSlices({ active }: SceneProps) {
  const [resolution, setResolution] = useState(8);
  const [playing, setPlaying] = useState(true);
  const speed = useSettingsStore((state) => state.speed);
  const reduced = useSettingsStore((state) => state.effectiveReducedMotion());

  const draw = useCallback(
    (ctx: CanvasRenderingContext2D, space: CoordinateSpace, time: number) => {
      drawSceneBase(ctx, space, 0.5);
      const cx = ctx.canvas.clientWidth / 2;
      const cy = ctx.canvas.clientHeight * 0.72;
      const n = Math.round(resolution);
      const live = active && playing && !reduced ? (time * 0.55 * speed) % 1 : 0.55;
      const slab = Math.floor(live * n);
      let volume = 0;

      for (let i = 0; i < n; i += 1) {
        for (let j = 0; j < n; j += 1) {
          const x = -2 + (4 * (i + 0.5)) / n;
          const y = -1.6 + (3.2 * (j + 0.5)) / n;
          const h = height(x, y);
          volume += h * (4 / n) * (3.2 / n);
          const p = project(x, y, h, cx, cy);
          const w = 90 / n;
          const d = 70 / n;
          ctx.globalAlpha = i === slab ? 0.88 : 0.34;
          ctx.fillStyle = i === slab ? sceneColors.yellow : sceneColors.blue;
          ctx.fillRect(p.x - w / 2, p.y, w, Math.max(3, 38 * h));
          ctx.strokeStyle = sceneColors.greyDim;
          ctx.lineWidth = 1;
          ctx.strokeRect(p.x - w / 2, p.y, w, Math.max(3, 38 * h));
          ctx.globalAlpha = i === slab ? 0.42 : 0.18;
          ctx.fillStyle = sceneColors.green;
          ctx.fillRect(p.x - w / 2, p.y + 38 * h, w, d);
        }
      }
      ctx.globalAlpha = 1;
      ctx.font = "13px var(--font-mono)";
      ctx.fillStyle = sceneColors.yellow;
      ctx.fillText("one x-slab: sum y first, then add slabs", 18, ctx.canvas.clientHeight - 26);
      drawReadout(ctx, [`boxes = ${n * n}`, `active slab = ${slab + 1}/${n}`, `volume ≈ ${volume.toFixed(3)}`]);
    },
    [active, playing, reduced, resolution, speed],
  );
  const ref = useScene(draw, [draw]);

  return (
    <div className="grid gap-3 p-3">
      <canvas ref={ref} className="h-[360px] w-full bg-[var(--bg-scene)]" aria-label="Fubini bread slicing Riemann sum" />
      <div className="grid gap-3 sm:grid-cols-[auto_1fr]">
        <PlayButton state={playing ? "pause" : "play"} onClick={() => setPlaying((value) => !value)} />
        <Slider label="Resolution" value={resolution} min={4} max={18} step={1} formatValue={(value) => `${Math.round(value)}×${Math.round(value)}`} onChange={setResolution} />
      </div>
    </div>
  );
}

