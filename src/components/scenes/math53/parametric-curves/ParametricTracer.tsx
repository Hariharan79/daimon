"use client";

import { useCallback, useState } from "react";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { Slider } from "@/components/ui/Slider";
import { PlayButton } from "@/components/ui/PlayButton";
import { arrow, axes, dot, parametricCurve } from "@/lib/engine/draw";
import { useScene } from "@/lib/engine/scene";
import type { MathPoint } from "@/lib/engine/space";
import type { CoordinateSpace } from "@/lib/engine/space";
import type { SceneProps } from "@/content/types";
import { useSettingsStore } from "@/state/settings";
import { drawReadout, drawSceneBase, sceneColors } from "../shared/canvas";

type Preset = "circle" | "lissajous" | "spiral" | "cycloid";

const options: Array<{ label: string; value: Preset }> = [
  { label: "Circle", value: "circle" },
  { label: "Lissajous", value: "lissajous" },
  { label: "Spiral", value: "spiral" },
  { label: "Cycloid", value: "cycloid" },
];

function range(preset: Preset): [number, number] {
  return preset === "cycloid" ? [0, Math.PI * 2] : [0, Math.PI * 2];
}

function curve(preset: Preset, t: number): MathPoint {
  if (preset === "lissajous") {
    return { x: 2.3 * Math.sin(3 * t + Math.PI / 5), y: 2.1 * Math.sin(2 * t) };
  }
  if (preset === "spiral") {
    const r = 0.25 + 0.34 * t;
    return { x: r * Math.cos(2.2 * t), y: r * Math.sin(2.2 * t) };
  }
  if (preset === "cycloid") {
    return { x: 0.58 * (t - Math.sin(t)) - 2.1, y: 0.58 * (1 - Math.cos(t)) - 1.1 };
  }
  return { x: 2.2 * Math.cos(t), y: 2.2 * Math.sin(t) };
}

function velocity(preset: Preset, t: number): MathPoint {
  const h = 0.002;
  const a = curve(preset, t - h);
  const b = curve(preset, t + h);
  return { x: (b.x - a.x) / (2 * h), y: (b.y - a.y) / (2 * h) };
}

export function ParametricTracer({ active }: SceneProps) {
  const [preset, setPreset] = useState<Preset>("circle");
  const [alpha, setAlpha] = useState(0.22);
  const [playing, setPlaying] = useState(true);
  const speed = useSettingsStore((state) => state.speed);
  const reduced = useSettingsStore((state) => state.effectiveReducedMotion());

  const draw = useCallback(
    (ctx: CanvasRenderingContext2D, space: CoordinateSpace, time: number) => {
      const liveAlpha = active && playing && !reduced ? (alpha + time * 0.06 * speed) % 1 : alpha;
      const tRange = range(preset);
      const t = tRange[0] + (tRange[1] - tRange[0]) * liveAlpha;
      const p = curve(preset, t);
      const v = velocity(preset, t);
      const speedValue = Math.hypot(v.x, v.y);
      const scale = speedValue < 1e-6 ? 0 : 0.42 / speedValue;

      drawSceneBase(ctx, space);
      axes(ctx, space, { color: sceneColors.grey, alpha: 0.5, width: 1.5 });
      parametricCurve(ctx, space, (u) => curve(preset, u), tRange, { color: sceneColors.grey, alpha: 0.34, width: 2, samples: 420 });
      parametricCurve(ctx, space, (u) => curve(preset, u), [tRange[0], t], { color: sceneColors.blue, width: 4, samples: 320 });
      dot(ctx, space, p, 0.1, sceneColors.blueSoft);
      arrow(ctx, space, p, { x: p.x + v.x * scale, y: p.y + v.y * scale }, { color: sceneColors.yellow, width: 4 });
      drawReadout(ctx, [`t = ${t.toFixed(3)}`, `speed = ${speedValue.toFixed(3)}`, `preset = ${preset}`]);
    },
    [active, alpha, playing, preset, reduced, speed],
  );
  const ref = useScene(draw, [draw]);

  return (
    <div className="grid gap-3 p-3">
      <canvas ref={ref} className="h-[330px] w-full bg-[var(--bg-scene)]" aria-label="Parametric curve tracer" />
      <SegmentedControl label="Curve" value={preset} options={options} onChange={setPreset} />
      <div className="grid gap-3 sm:grid-cols-[auto_1fr]">
        <PlayButton state={playing && active && !reduced ? "pause" : "play"} onClick={() => setPlaying((value) => !value)} />
        <Slider label="t" value={alpha} min={0} max={1} step={0.001} formatValue={(value) => `${Math.round(value * 100)}%`} onChange={setAlpha} />
      </div>
    </div>
  );
}
