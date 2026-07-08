"use client";

import { useCallback } from "react";
import { SettingsControls } from "@/components/layout/SettingsDrawer";
import { colormap, GREY_D, WHITE, YELLOW } from "@/lib/colors";
import { smooth } from "@/lib/easing";
import { arrow, clearScene, dot, grid } from "@/lib/engine/draw";
import { useScene } from "@/lib/engine/scene";
import type { CoordinateSpace } from "@/lib/engine/space";
import { useProgressStore } from "@/state/progress";
import { useSettingsStore } from "@/state/settings";

function drawPreview(ctx: CanvasRenderingContext2D, space: CoordinateSpace, t: number, detail: "intuition" | "rigor") {
  clearScene(ctx);
  space.setCenter({ x: 0, y: 0 });
  grid(ctx, space, 0.5, { color: GREY_D, alpha: 0.18, width: 1 });
  const theta = t * 0.8;
  const radius = detail === "rigor" ? 1.6 : 1.2;
  const tip = { x: Math.cos(theta) * radius, y: Math.sin(theta) * radius };
  arrow(ctx, space, { x: 0, y: 0 }, tip, { color: YELLOW, width: 4 });
  dot(ctx, space, tip, 0.09, colormap((Math.sin(theta) + 1) / 2));
  ctx.fillStyle = WHITE;
  ctx.font = "600 18px var(--font-heading)";
  ctx.fillText(detail === "rigor" ? "rigor preview" : "intuition preview", 18, 30);
  ctx.globalAlpha = smooth((Math.sin(t) + 1) / 2) * 0.45 + 0.25;
  ctx.fillStyle = colormap(0.25);
  ctx.fillRect(18, ctx.canvas.clientHeight - 38, detail === "rigor" ? 160 : 92, 8);
  ctx.globalAlpha = 1;
}

function SettingsPreview() {
  const reduced = useSettingsStore((state) => state.effectiveReducedMotion());
  const speed = useSettingsStore((state) => state.speed);
  const detail = useSettingsStore((state) => state.detailLevel);
  const draw = useCallback(
    (ctx: CanvasRenderingContext2D, space: CoordinateSpace, t: number) => {
      drawPreview(ctx, space, reduced ? 8 : t * speed, detail);
    },
    [detail, reduced, speed],
  );
  const ref = useScene(draw, [draw]);
  return <canvas ref={ref} className="h-[320px] w-full border border-[var(--border)] bg-[var(--bg-scene)]" />;
}

export default function SettingsPage() {
  const resetProgress = useProgressStore((state) => state.resetProgress);

  return (
    <div className="mx-auto grid max-w-6xl gap-8 px-5 py-12 lg:grid-cols-[minmax(0,28rem)_1fr]">
      <section>
        <h1 className="font-heading text-5xl text-[var(--text)]">Settings</h1>
        <p className="mt-4 text-sm leading-6 text-[var(--text-dim)]">
          Personalization is global and stored locally in this browser.
        </p>
        <div className="mt-8 border border-[var(--border)] bg-[var(--bg-panel)] p-5">
          <SettingsControls />
        </div>
        <button
          type="button"
          className="mt-5 rounded-md border border-[var(--warning)] px-4 py-3 text-sm font-semibold text-[var(--warning)] hover:bg-[var(--bg-panel)]"
          onClick={() => {
            if (window.confirm("Reset all lesson progress?")) {
              resetProgress();
            }
          }}
        >
          Reset all progress
        </button>
      </section>
      <section>
        <h2 className="font-heading text-3xl text-[var(--text)]">Live preview</h2>
        <p className="mt-3 text-sm leading-6 text-[var(--text-dim)]">
          Theme, accent, motion, speed, and detail settings apply immediately.
        </p>
        <div className="mt-6">
          <SettingsPreview />
        </div>
      </section>
    </div>
  );
}
