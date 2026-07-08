"use client";

import { useCallback } from "react";
import { colormap, GREY_B, GREY_D, WHITE } from "@/lib/colors";
import { smooth } from "@/lib/easing";
import { clearScene, grid } from "@/lib/engine/draw";
import { useScene } from "@/lib/engine/scene";
import type { CoordinateSpace } from "@/lib/engine/space";
import { useSettingsStore } from "@/state/settings";
import type { SceneProps } from "./types";

interface PlaceholderSceneProps extends SceneProps {
  title: string;
}

function drawPlaceholder(ctx: CanvasRenderingContext2D, space: CoordinateSpace, t: number, title: string, active: boolean) {
  clearScene(ctx);
  space.setCenter({ x: 0, y: 0 });
  const pulse = active ? (Math.sin(t * 0.55) + 1) / 2 : 0.35;
  grid(ctx, space, 0.5, { color: GREY_D, alpha: 0.16 + pulse * 0.08, width: 1 });

  for (let i = 0; i < 28; i += 1) {
    const seed = i * 1.618;
    const x = ((seed * 2.7 + t * 0.14) % 8) - 4;
    const y = Math.sin(seed + t * 0.35) * 2.2 + Math.cos(seed * 1.7) * 0.45;
    const p = space.toPx({ x, y });
    ctx.globalAlpha = active ? 0.16 : 0.08;
    ctx.fillStyle = colormap((Math.sin(seed + t * 0.22) + 1) / 2);
    ctx.beginPath();
    ctx.arc(p.x, p.y, 2.2 + pulse * 1.5, 0, Math.PI * 2);
    ctx.fill();
  }

  const words = title.split(/\s+/);
  ctx.font = "600 30px var(--font-heading)";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const lineHeight = 40;
  const startY = ctx.canvas.clientHeight / 2 - ((words.length - 1) * lineHeight) / 2;
  words.forEach((word, index) => {
    const alpha = smooth(Math.max(0, Math.min(1, (t - index * 0.16) / 0.9)));
    ctx.globalAlpha = alpha;
    ctx.fillStyle = index % 2 === 0 ? WHITE : GREY_B;
    ctx.fillText(word, ctx.canvas.clientWidth / 2, startY + index * lineHeight);
  });
  ctx.globalAlpha = 1;
}

export function PlaceholderScene({ active, title }: PlaceholderSceneProps) {
  const reduced = useSettingsStore((state) => state.effectiveReducedMotion());
  const speed = useSettingsStore((state) => state.speed);
  const draw = useCallback(
    (ctx: CanvasRenderingContext2D, space: CoordinateSpace, t: number) => {
      drawPlaceholder(ctx, space, reduced ? 10 : t * speed, title, active && !reduced);
    },
    [active, reduced, speed, title],
  );
  const canvasRef = useScene(draw, [draw]);

  return (
    <canvas
      ref={canvasRef}
      className="h-full min-h-[280px] w-full bg-[var(--bg-scene)]"
      aria-label={`${title} animated placeholder scene`}
    />
  );
}
