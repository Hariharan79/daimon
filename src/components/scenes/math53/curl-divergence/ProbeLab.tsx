"use client";

import { useCallback, useRef, useState } from "react";
import { Katex } from "@/components/ui/Katex";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { dot } from "@/lib/engine/draw";
import { useScene } from "@/lib/engine/scene";
import type { CoordinateSpace, MathPoint } from "@/lib/engine/space";
import type { SceneProps } from "@/content/types";
import { drawReadout, drawSceneBase, pointFromPointer, sceneColors } from "../shared/canvas";
import { drawQuiver } from "../shared/vector-draw";
import { fieldFor, fieldOptions, numericCurl, numericDiv, type FieldPreset } from "../shared/vector-field";

type DragTarget = "curl" | "div" | null;

function drawPinwheel(ctx: CanvasRenderingContext2D, space: CoordinateSpace, p: MathPoint, angle: number, curl: number): void {
  const c = space.toPx(p);
  ctx.save();
  ctx.translate(c.x, c.y);
  ctx.rotate(-angle);
  for (let i = 0; i < 4; i += 1) {
    ctx.rotate(Math.PI / 2);
    ctx.fillStyle = curl >= 0 ? sceneColors.yellow : sceneColors.red;
    ctx.globalAlpha = 0.84;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(space.scalePx(0.42), space.scalePx(0.08));
    ctx.lineTo(space.scalePx(0.16), space.scalePx(0.28));
    ctx.closePath();
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.strokeStyle = sceneColors.white;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(0, 0, space.scalePx(0.45), 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

function drawBalloon(ctx: CanvasRenderingContext2D, space: CoordinateSpace, p: MathPoint, div: number, time: number): void {
  const r = 0.42 + 0.16 * Math.tanh(div) + 0.025 * Math.sin(time * 5);
  const c = space.toPx(p);
  ctx.fillStyle = div >= 0 ? sceneColors.green : sceneColors.red;
  ctx.globalAlpha = 0.28;
  ctx.beginPath();
  ctx.arc(c.x, c.y, space.scalePx(Math.max(0.18, r)), 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.strokeStyle = div >= 0 ? sceneColors.green : sceneColors.red;
  ctx.lineWidth = 3;
  ctx.stroke();
  dot(ctx, space, p, 0.045, sceneColors.white);
}

export function ProbeLab({ active }: SceneProps) {
  const [preset, setPreset] = useState<FieldPreset>("vortex");
  const [curlProbe, setCurlProbe] = useState({ x: 1.35, y: 0.7 });
  const [divProbe, setDivProbe] = useState({ x: -1.55, y: -0.45 });
  const drag = useRef<DragTarget>(null);

  const draw = useCallback(
    (ctx: CanvasRenderingContext2D, space: CoordinateSpace, time: number) => {
      const field = fieldFor(preset);
      const curl = numericCurl(field, curlProbe);
      const div = numericDiv(field, divProbe);
      drawSceneBase(ctx, space, 0.5);
      drawQuiver(ctx, space, field, 13);
      drawPinwheel(ctx, space, curlProbe, active ? time * curl * 1.7 : curl, curl);
      drawBalloon(ctx, space, divProbe, div, time);
      drawReadout(ctx, [`curl = ${curl.toFixed(3)}`, `div = ${div.toFixed(3)}`, Math.abs(curl) < 0.05 ? "pinwheel parked" : "pinwheel spinning"]);
    },
    [active, curlProbe, divProbe, preset],
  );
  const ref = useScene(draw, [draw]);

  return (
    <div className="grid gap-3 p-3">
      <canvas
        ref={ref}
        className="h-[360px] w-full touch-none bg-[var(--bg-scene)]"
        aria-label="Curl and divergence draggable probes"
        onPointerDown={(event) => {
          const p = pointFromPointer(event.currentTarget, event);
          drag.current = Math.hypot(p.x - curlProbe.x, p.y - curlProbe.y) < Math.hypot(p.x - divProbe.x, p.y - divProbe.y) ? "curl" : "div";
          event.currentTarget.setPointerCapture(event.pointerId);
        }}
        onPointerMove={(event) => {
          if (!drag.current || event.buttons !== 1) return;
          const p = pointFromPointer(event.currentTarget, event);
          if (drag.current === "curl") setCurlProbe(p);
          else setDivProbe(p);
        }}
        onPointerUp={() => {
          drag.current = null;
        }}
      />
      <SegmentedControl label="Field" value={preset} options={fieldOptions} onChange={setPreset} />
      <div className="grid gap-2 text-sm text-[var(--text-dim)] sm:grid-cols-2">
        <p>
          <Katex tex="\operatorname{curl}\mathbf F=\partial Q/\partial x-\partial P/\partial y" /> spins the pinwheel.
        </p>
        <p>
          <Katex tex="\operatorname{div}\mathbf F=\partial P/\partial x+\partial Q/\partial y" /> breathes the balloon.
        </p>
      </div>
    </div>
  );
}

