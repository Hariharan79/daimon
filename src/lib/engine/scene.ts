"use client";

import { useEffect, useRef, type RefObject } from "react";
import { CoordinateSpace } from "./space";

type FrameCallback = (ctx: CanvasRenderingContext2D, space: CoordinateSpace, t: number, dt: number) => void;

export class Scene {
  readonly canvas: HTMLCanvasElement;
  readonly ctx: CanvasRenderingContext2D;
  readonly space: CoordinateSpace;
  speed = 1;
  private callbacks = new Set<FrameCallback>();
  private raf: number | null = null;
  private last = 0;
  private elapsed = 0;
  private resizeObserver?: ResizeObserver;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      throw new Error("2D canvas context is unavailable.");
    }
    this.ctx = ctx;
    this.space = new CoordinateSpace(canvas.clientWidth || 1, canvas.clientHeight || 1, window.devicePixelRatio || 1);
    this.resize();
    this.resizeObserver = new ResizeObserver(() => this.resize());
    this.resizeObserver.observe(canvas);
  }

  onFrame(cb: FrameCallback): () => void {
    this.callbacks.add(cb);
    cb(this.ctx, this.space, this.elapsed, 0);
    return () => this.callbacks.delete(cb);
  }

  resize(): void {
    const dpr = window.devicePixelRatio || 1;
    const width = Math.max(1, this.canvas.clientWidth);
    const height = Math.max(1, this.canvas.clientHeight);
    this.canvas.width = Math.floor(width * dpr);
    this.canvas.height = Math.floor(height * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.space.setSize(width, height);
    this.callbacks.forEach((cb) => cb(this.ctx, this.space, this.elapsed, 0));
  }

  start(): void {
    if (this.raf !== null) {
      return;
    }
    this.last = performance.now();
    const frame = (now: number) => {
      const dt = ((now - this.last) / 1000) * this.speed;
      this.last = now;
      this.elapsed += dt;
      this.callbacks.forEach((cb) => cb(this.ctx, this.space, this.elapsed, dt));
      this.raf = requestAnimationFrame(frame);
    };
    this.raf = requestAnimationFrame(frame);
  }

  pause(): void {
    if (this.raf !== null) {
      cancelAnimationFrame(this.raf);
      this.raf = null;
    }
  }

  resume(): void {
    this.start();
  }

  reset(): void {
    this.elapsed = 0;
  }

  destroy(): void {
    this.pause();
    this.resizeObserver?.disconnect();
    this.callbacks.clear();
  }
}

export function useScene(
  draw: (ctx: CanvasRenderingContext2D, space: CoordinateSpace, t: number, dt: number) => void,
  deps: React.DependencyList,
): RefObject<HTMLCanvasElement | null> {
  const ref = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!ref.current) {
      return;
    }
    const scene = new Scene(ref.current);
    const off = scene.onFrame((ctx, space, t, dt) => draw(ctx, space, t, dt));
    scene.start();
    return () => {
      off();
      scene.destroy();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  return ref;
}
