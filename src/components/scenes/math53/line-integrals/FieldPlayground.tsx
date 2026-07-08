"use client";

import { useCallback, useRef, useState } from "react";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { dot } from "@/lib/engine/draw";
import { useScene } from "@/lib/engine/scene";
import type { CoordinateSpace, MathPoint } from "@/lib/engine/space";
import type { SceneProps } from "@/content/types";
import { drawReadout, drawSceneBase, pointFromPointer, sceneColors } from "../shared/canvas";
import { drawPath, drawQuiver } from "../shared/vector-draw";
import { fieldFor, fieldOptions, mag, scale, unit, type FieldPreset } from "../shared/vector-field";

interface Particle {
  p: MathPoint;
  trail: MathPoint[];
}

export function FieldPlayground({ active }: SceneProps) {
  const [preset, setPreset] = useState<FieldPreset>("vortex");
  const particles = useRef<Particle[]>([{ p: { x: 1.8, y: 0.3 }, trail: [{ x: 1.8, y: 0.3 }] }]);

  const draw = useCallback(
    (ctx: CanvasRenderingContext2D, space: CoordinateSpace, _time: number, dt = 1 / 60) => {
      const field = fieldFor(preset);
      drawSceneBase(ctx, space, 0.5);
      drawQuiver(ctx, space, field, 13);
      if (active) {
        particles.current = particles.current.map((particle) => {
          const v = field(particle.p.x, particle.p.y);
          const step = scale(unit(v), Math.min(0.06, mag(v) * dt * 0.9));
          const next = { x: particle.p.x + step.x, y: particle.p.y + step.y };
          const wrapped = Math.hypot(next.x, next.y) > 3.6 ? particle.trail[0] : next;
          return { p: wrapped, trail: [...particle.trail.slice(-90), wrapped] };
        });
      }
      particles.current.forEach((particle) => {
        drawPath(ctx, space, particle.trail, sceneColors.green, 2);
        dot(ctx, space, particle.p, 0.07, sceneColors.yellow);
      });
      drawReadout(ctx, [`field = ${preset}`, `particles = ${particles.current.length}`, "click: drop leaf"]);
    },
    [active, preset],
  );
  const ref = useScene(draw, [draw]);

  return (
    <div className="grid gap-3 p-3">
      <canvas
        ref={ref}
        className="h-[350px] w-full touch-none bg-[var(--bg-scene)]"
        aria-label="Vector field playground with streamline particles"
        onPointerDown={(event) => {
          const p = pointFromPointer(event.currentTarget, event);
          particles.current = [...particles.current.slice(-6), { p, trail: [p] }];
        }}
      />
      <SegmentedControl label="Field" value={preset} options={fieldOptions} onChange={setPreset} />
    </div>
  );
}

