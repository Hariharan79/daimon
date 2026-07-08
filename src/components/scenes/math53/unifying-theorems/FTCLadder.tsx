"use client";

import { useCallback, useState } from "react";
import { Slider } from "@/components/ui/Slider";
import { useScene } from "@/lib/engine/scene";
import type { CoordinateSpace } from "@/lib/engine/space";
import { drawReadout, drawSceneBase, sceneColors } from "../shared/canvas";

const panels = [
  { title: "FTC", inside: "f'", boundary: "ends" },
  { title: "Green", inside: "curl", boundary: "curve" },
  { title: "Stokes", inside: "curl flux", boundary: "rim" },
  { title: "Divergence", inside: "div", boundary: "surface" },
];

export function FTCLadder() {
  const [focus, setFocus] = useState(2);
  const draw = useCallback(
    (ctx: CanvasRenderingContext2D, space: CoordinateSpace) => {
      drawSceneBase(ctx, space, 0.5);
      const gap = 10;
      const panelGap = gap * (panels.length - 1);
      const w = Math.max(0, ctx.canvas.clientWidth - 40 - panelGap) / panels.length;
      const y = 62;
      panels.forEach((panel, index) => {
        const x = 20 + index * (w + gap);
        const hot = Math.round(focus) === index;
        ctx.strokeStyle = hot ? sceneColors.yellow : sceneColors.greyDim;
        ctx.lineWidth = hot ? 3 : 1;
        ctx.strokeRect(x, y, w, 176);
        ctx.fillStyle = hot ? sceneColors.yellow : sceneColors.white;
        ctx.font = "15px var(--font-mono)";
        ctx.fillText(panel.title, x + 12, y + 24);
        ctx.strokeStyle = sceneColors.blue;
        ctx.lineWidth = 4;
        ctx.beginPath();
        if (index === 0) {
          ctx.moveTo(x + 22, y + 96);
          ctx.lineTo(x + w - 22, y + 96);
        } else if (index === 1) {
          ctx.rect(x + 28, y + 68, Math.max(0, w - 56), 70);
        } else if (index === 2) {
          const rimRadiusX = Math.max(0, w * 0.32);
          ctx.ellipse(x + w / 2, y + 104, rimRadiusX, 46, 0, 0, Math.PI * 2);
        } else {
          ctx.arc(x + w / 2, y + 104, 44, 0, Math.PI * 2);
        }
        ctx.stroke();
        ctx.fillStyle = sceneColors.green;
        ctx.font = "12px var(--font-mono)";
        ctx.fillText(panel.inside, x + 14, y + 154);
        ctx.fillStyle = sceneColors.yellow;
        ctx.fillText(`=> ${panel.boundary}`, x + 14, y + 171);
      });
      ctx.fillStyle = sceneColors.white;
      ctx.font = "14px var(--font-mono)";
      ctx.fillText("interior sum => boundary total", 20, ctx.canvas.clientHeight - 48);
      drawReadout(ctx, ["one theorem, four costumes", `focus = ${panels[Math.round(focus)].title}`]);
    },
    [focus],
  );
  const ref = useScene(draw, [draw]);

  return (
    <div className="grid gap-3 p-3">
      <canvas ref={ref} className="h-[330px] w-full bg-[var(--bg-scene)]" aria-label="FTC Green Stokes Divergence ladder" />
      <Slider label="Focus" value={focus} min={0} max={3} step={1} formatValue={(value) => panels[Math.round(value)].title} onChange={setFocus} />
    </div>
  );
}
