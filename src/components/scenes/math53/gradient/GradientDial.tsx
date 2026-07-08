"use client";

import { useCallback, useRef, useState } from "react";
import { PlayButton } from "@/components/ui/PlayButton";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { angleArc, arrow, dot } from "@/lib/engine/draw";
import { useScene } from "@/lib/engine/scene";
import type { CoordinateSpace } from "@/lib/engine/space";
import type { SceneProps } from "@/content/types";
import { directionalDerivative, gaussianMix, magnitude, normalize, numericGradient, saddleField } from "@/lib/math/gradient";
import type { ScalarField } from "@/lib/math/gradient";
import { useSettingsStore } from "@/state/settings";
import { drawContours, drawReadout, drawSceneBase, pointFromPointer, sceneColors } from "../shared/canvas";

type Preset = "bumps" | "saddle";
type DragMode = "point" | "angle" | null;

const options: Array<{ label: string; value: Preset }> = [
  { label: "Two bumps", value: "bumps" },
  { label: "Saddle", value: "saddle" },
];

function fieldFor(preset: Preset): ScalarField {
  return preset === "saddle" ? saddleField : gaussianMix;
}

function levelsFor(f: ScalarField): number[] {
  const values: number[] = [];
  for (let i = 0; i < 7; i += 1) {
    const x = -3 + i;
    values.push(f(x, -2.2), f(x, 0), f(x, 2.2));
  }
  const min = Math.min(...values);
  const max = Math.max(...values);
  return Array.from({ length: 11 }, (_, i) => min + ((max - min) * i) / 10);
}

function wrapAngle(angle: number): number {
  let value = angle;
  while (value <= -Math.PI) value += Math.PI * 2;
  while (value > Math.PI) value -= Math.PI * 2;
  return value;
}

export function GradientDial({ active }: SceneProps) {
  const [preset, setPreset] = useState<Preset>("bumps");
  const [point, setPoint] = useState({ x: -0.35, y: 0.55 });
  const [angle, setAngle] = useState(0.35);
  const [playing, setPlaying] = useState(false);
  const drag = useRef<DragMode>(null);
  const speed = useSettingsStore((state) => state.speed);
  const reduced = useSettingsStore((state) => state.effectiveReducedMotion());

  const draw = useCallback(
    (ctx: CanvasRenderingContext2D, space: CoordinateSpace, time: number) => {
      const f = fieldFor(preset);
      const liveAngle = active && playing && !reduced ? angle + time * 0.55 * speed : angle;
      const grad = numericGradient(f, point.x, point.y);
      const gradMag = magnitude(grad);
      const unitGrad = normalize(grad);
      const u = { x: Math.cos(liveAngle), y: Math.sin(liveAngle) };
      const du = directionalDerivative(f, point, liveAngle);
      const gradAngle = Math.atan2(unitGrad.y, unitGrad.x);
      const theta = wrapAngle(liveAngle - gradAngle);

      drawSceneBase(ctx, space, 0.5);
      drawContours(ctx, space, f, levelsFor(f), 3.8, 58);
      const level = f(point.x, point.y);
      drawContours(ctx, space, f, [level], 3.8, 58);

      dot(ctx, space, point, 0.1, sceneColors.yellow);
      arrow(ctx, space, point, { x: point.x + unitGrad.x * 0.95, y: point.y + unitGrad.y * 0.95 }, { color: sceneColors.blue, width: 5 });
      arrow(ctx, space, point, { x: point.x + u.x * 0.95, y: point.y + u.y * 0.95 }, { color: sceneColors.yellow, width: 4 });
      angleArc(ctx, space, point, 0.46, gradAngle, liveAngle, { color: sceneColors.green, width: 3 });

      const graphX = ctx.canvas.clientWidth - 184;
      const graphY = 78;
      const graphW = 150;
      const graphH = 92;
      ctx.strokeStyle = sceneColors.grey;
      ctx.lineWidth = 1;
      ctx.strokeRect(graphX, graphY, graphW, graphH);
      ctx.beginPath();
      for (let i = 0; i <= 160; i += 1) {
        const a = -Math.PI + (Math.PI * 2 * i) / 160;
        const value = gradMag * Math.cos(a);
        const x = graphX + (graphW * i) / 160;
        const y = graphY + graphH / 2 - (value / Math.max(0.1, gradMag)) * (graphH * 0.42);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = sceneColors.blue;
      ctx.lineWidth = 2;
      ctx.stroke();
      const markerX = graphX + ((theta + Math.PI) / (Math.PI * 2)) * graphW;
      const markerY = graphY + graphH / 2 - (du / Math.max(0.1, gradMag)) * (graphH * 0.42);
      ctx.fillStyle = sceneColors.yellow;
      ctx.beginPath();
      ctx.arc(markerX, markerY, 5, 0, Math.PI * 2);
      ctx.fill();

      drawReadout(ctx, [`|∇f| = ${gradMag.toFixed(3)}`, `θ = ${((Math.abs(theta) * 180) / Math.PI).toFixed(1)}°`, `D_u f = ${du.toFixed(3)}`]);
    },
    [active, angle, playing, point, preset, reduced, speed],
  );
  const ref = useScene(draw, [draw]);

  return (
    <div className="grid gap-3 p-3">
      <canvas
        ref={ref}
        className="h-[390px] w-full touch-none bg-[var(--bg-scene)]"
        aria-label="Gradient directional derivative dial"
        onPointerDown={(event) => {
          const p = pointFromPointer(event.currentTarget, event);
          drag.current = Math.hypot(p.x - point.x, p.y - point.y) < 0.45 ? "point" : "angle";
          event.currentTarget.setPointerCapture(event.pointerId);
          if (drag.current === "point") setPoint(p);
          else setAngle(Math.atan2(p.y - point.y, p.x - point.x));
        }}
        onPointerMove={(event) => {
          if (!drag.current || event.buttons !== 1) return;
          const p = pointFromPointer(event.currentTarget, event);
          if (drag.current === "point") {
            setPoint({ x: Math.max(-3, Math.min(3, p.x)), y: Math.max(-3, Math.min(3, p.y)) });
          } else {
            setAngle(Math.atan2(p.y - point.y, p.x - point.x));
          }
        }}
        onPointerUp={() => {
          drag.current = null;
        }}
      />
      <div className="grid gap-3 sm:grid-cols-[auto_1fr]">
        <PlayButton state={playing ? "pause" : "play"} onClick={() => setPlaying((value) => !value)} />
        <SegmentedControl label="Field" value={preset} options={options} onChange={setPreset} />
      </div>
    </div>
  );
}
