"use client";

import { useCallback, useState } from "react";
import { PlayButton } from "@/components/ui/PlayButton";
import { Slider } from "@/components/ui/Slider";
import { useScene } from "@/lib/engine/scene";
import type { CoordinateSpace } from "@/lib/engine/space";
import type { SceneProps } from "@/content/types";
import { useSettingsStore } from "@/state/settings";
import { drawReadout, drawSceneBase, sceneColors } from "../shared/canvas";

function edgeWave(i: number, j: number, progress: number, n: number): number {
  return Math.max(0, Math.min(1, progress * 2.1 - (i + j) / (n * 1.3)));
}

export function CancellationGrid({ active }: SceneProps) {
  const [resolution, setResolution] = useState(6);
  const [playing, setPlaying] = useState(true);
  const speed = useSettingsStore((state) => state.speed);
  const reduced = useSettingsStore((state) => state.effectiveReducedMotion());

  const draw = useCallback(
    (ctx: CanvasRenderingContext2D, space: CoordinateSpace, time: number) => {
      drawSceneBase(ctx, space, 0.5);
      const n = Math.round(resolution);
      const size = Math.max(0, Math.min(ctx.canvas.clientWidth - 72, ctx.canvas.clientHeight - 112));
      const x0 = (ctx.canvas.clientWidth - size) / 2;
      const y0 = 54;
      const cell = size / n;
      const progress = active && playing && !reduced ? (time * 0.18 * speed) % 1 : 0.78;

      for (let i = 0; i < n; i += 1) {
        for (let j = 0; j < n; j += 1) {
          const x = x0 + i * cell;
          const y = y0 + j * cell;
          ctx.strokeStyle = sceneColors.greyDim;
          ctx.lineWidth = 1;
          ctx.strokeRect(x, y, cell, cell);
          ctx.strokeStyle = sceneColors.blue;
          ctx.lineWidth = 2;
          ctx.globalAlpha = 0.35;
          ctx.beginPath();
          ctx.arc(x + cell / 2, y + cell / 2, cell * 0.23, 0.2, Math.PI * 1.7);
          ctx.stroke();
          ctx.globalAlpha = 1;
        }
      }

      for (let i = 1; i < n; i += 1) {
        for (let j = 0; j < n; j += 1) {
          const fade = edgeWave(i, j, progress, n);
          ctx.strokeStyle = sceneColors.yellow;
          ctx.globalAlpha = 1 - fade;
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.moveTo(x0 + i * cell, y0 + j * cell + cell * 0.18);
          ctx.lineTo(x0 + i * cell, y0 + (j + 1) * cell - cell * 0.18);
          ctx.stroke();
        }
      }
      for (let j = 1; j < n; j += 1) {
        for (let i = 0; i < n; i += 1) {
          const fade = edgeWave(i, j, progress, n);
          ctx.strokeStyle = sceneColors.yellow;
          ctx.globalAlpha = 1 - fade;
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.moveTo(x0 + i * cell + cell * 0.18, y0 + j * cell);
          ctx.lineTo(x0 + (i + 1) * cell - cell * 0.18, y0 + j * cell);
          ctx.stroke();
        }
      }
      ctx.globalAlpha = 1;
      ctx.strokeStyle = sceneColors.green;
      ctx.lineWidth = 5;
      ctx.strokeRect(x0, y0, size, size);
      ctx.font = "13px var(--font-mono)";
      ctx.fillStyle = sceneColors.yellow;
      ctx.fillText("shared interior edges cancel in opposite directions", x0, y0 + size + 28);
      drawReadout(ctx, [`cells = ${n * n}`, "sum of cells = boundary total", `boundary circulation = ${(4 * size / 100).toFixed(3)}`]);
    },
    [active, playing, reduced, resolution, speed],
  );
  const ref = useScene(draw, [draw]);

  return (
    <div className="grid gap-3 p-3">
      <canvas ref={ref} className="h-[370px] w-full bg-[var(--bg-scene)]" aria-label="Green theorem cancellation grid" />
      <div className="grid gap-3 sm:grid-cols-[auto_1fr]">
        <PlayButton state={playing ? "pause" : "play"} onClick={() => setPlaying((value) => !value)} />
        <Slider label="Resolution" value={resolution} min={3} max={12} step={1} formatValue={(value) => `${Math.round(value)}×${Math.round(value)}`} onChange={setResolution} />
      </div>
    </div>
  );
}
