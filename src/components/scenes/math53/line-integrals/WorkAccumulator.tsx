"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import { PlayButton } from "@/components/ui/PlayButton";
import { arrow, dot } from "@/lib/engine/draw";
import { useScene } from "@/lib/engine/scene";
import type { CoordinateSpace, MathPoint } from "@/lib/engine/space";
import type { SceneProps } from "@/content/types";
import { useSettingsStore } from "@/state/settings";
import { drawReadout, drawSceneBase, pointFromPointer, sceneColors } from "../shared/canvas";
import { drawPath, drawQuiver, drawStripChart } from "../shared/vector-draw";
import { dot as dotProduct, fieldFor, integrateWork, normal, pathTangent, samplePath, scale, unit } from "../shared/vector-field";

const start = { x: -2.7, y: -1.2 };
const end = { x: 2.65, y: 1.15 };

function bezier(control: MathPoint) {
  return (t: number) => {
    const a = (1 - t) ** 2;
    const b = 2 * (1 - t) * t;
    const c = t * t;
    return { x: a * start.x + b * control.x + c * end.x, y: a * start.y + b * control.y + c * end.y };
  };
}

export function WorkAccumulator({ active }: SceneProps) {
  const [control, setControl] = useState({ x: -0.35, y: 1.95 });
  const [playing, setPlaying] = useState(true);
  const dragging = useRef(false);
  const speed = useSettingsStore((state) => state.speed);
  const reduced = useSettingsStore((state) => state.effectiveReducedMotion());
  const path = useMemo(() => bezier(control), [control]);
  const samples = useMemo(() => samplePath(path, 140), [path]);

  const draw = useCallback(
    (ctx: CanvasRenderingContext2D, space: CoordinateSpace, time: number) => {
      const field = fieldFor("shear");
      const t = active && playing && !reduced ? (time * 0.13 * speed) % 1 : 0.45;
      const p = path(t);
      const tangent = pathTangent(path, t);
      const f = field(p.x, p.y);
      const along = scale(tangent, dotProduct(f, tangent));
      const perp = scale(normal(tangent), dotProduct(f, normal(tangent)));
      const upto = Math.max(0, Math.min(samples.length - 1, Math.floor(t * (samples.length - 1))));
      const chart = samples.map((_point, index) => integrateWork(field, samples, index));
      const work = chart[upto] ?? 0;

      drawSceneBase(ctx, space, 0.5);
      drawQuiver(ctx, space, field, 12);
      drawPath(ctx, space, samples, sceneColors.blue, 4);
      drawPath(ctx, space, samples.slice(0, upto + 1), sceneColors.yellow, 5);
      dot(ctx, space, control, 0.08, sceneColors.yellow);
      dot(ctx, space, p, 0.1, sceneColors.white);
      arrow(ctx, space, p, { x: p.x + along.x * 0.85, y: p.y + along.y * 0.85 }, { color: sceneColors.green, width: 5 });
      arrow(ctx, space, p, { x: p.x + perp.x * 0.85, y: p.y + perp.y * 0.85 }, { color: sceneColors.grey, width: 3, alpha: 0.55 });
      drawStripChart(ctx, 16, ctx.canvas.clientHeight - 86, Math.min(250, ctx.canvas.clientWidth - 32), 62, chart, upto);
      drawReadout(ctx, [`F·T = ${dotProduct(f, unit(tangent)).toFixed(3)}`, `work = ${work.toFixed(3)}`, "green counts, grey vanishes"]);
    },
    [active, control, path, playing, reduced, samples, speed],
  );
  const ref = useScene(draw, [draw]);

  return (
    <div className="grid gap-3 p-3">
      <canvas
        ref={ref}
        className="h-[360px] w-full touch-none bg-[var(--bg-scene)]"
        aria-label="Work accumulator along a curve"
        onPointerDown={(event) => {
          dragging.current = true;
          event.currentTarget.setPointerCapture(event.pointerId);
          setControl(pointFromPointer(event.currentTarget, event));
        }}
        onPointerMove={(event) => {
          if (!dragging.current || event.buttons !== 1) return;
          setControl(pointFromPointer(event.currentTarget, event));
        }}
        onPointerUp={() => {
          dragging.current = false;
        }}
      />
      <PlayButton state={playing ? "pause" : "play"} onClick={() => setPlaying((value) => !value)} />
    </div>
  );
}
