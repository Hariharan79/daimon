import type { MathPoint } from "@/lib/engine/space";

export interface Vec2 {
  x: number;
  y: number;
}

export type FieldPreset = "uniform" | "vortex" | "source" | "hill" | "shear";
export type VectorField = (x: number, y: number) => Vec2;

export const fieldOptions: Array<{ label: string; value: FieldPreset }> = [
  { label: "Uniform", value: "uniform" },
  { label: "Vortex", value: "vortex" },
  { label: "Source", value: "source" },
  { label: "Hill", value: "hill" },
  { label: "Shear", value: "shear" },
];

export function fieldFor(preset: FieldPreset): VectorField {
  if (preset === "uniform") return () => ({ x: 0.9, y: 0.15 });
  if (preset === "vortex") return (x, y) => ({ x: -0.55 * y, y: 0.55 * x });
  if (preset === "source") {
    return (x, y) => {
      const scale = 1 / Math.max(0.7, Math.hypot(x, y));
      return { x: x * scale, y: y * scale };
    };
  }
  if (preset === "shear") return (_x, y) => ({ x: 0.55 * y, y: 0.25 * Math.sin(y) });
  return (x, y) => {
    const hill = Math.exp(-0.18 * (x * x + y * y));
    return { x: -0.36 * x * hill, y: -0.36 * y * hill };
  };
}

export function add(a: Vec2, b: Vec2): Vec2 {
  return { x: a.x + b.x, y: a.y + b.y };
}

export function sub(a: Vec2, b: Vec2): Vec2 {
  return { x: a.x - b.x, y: a.y - b.y };
}

export function scale(v: Vec2, k: number): Vec2 {
  return { x: v.x * k, y: v.y * k };
}

export function dot(a: Vec2, b: Vec2): number {
  return a.x * b.x + a.y * b.y;
}

export function mag(v: Vec2): number {
  return Math.hypot(v.x, v.y);
}

export function unit(v: Vec2): Vec2 {
  const len = mag(v);
  return len < 1e-9 ? { x: 1, y: 0 } : { x: v.x / len, y: v.y / len };
}

export function normal(v: Vec2): Vec2 {
  const u = unit(v);
  return { x: -u.y, y: u.x };
}

export function numericCurl(field: VectorField, p: MathPoint, h = 0.01): number {
  const qx = (field(p.x + h, p.y).y - field(p.x - h, p.y).y) / (2 * h);
  const py = (field(p.x, p.y + h).x - field(p.x, p.y - h).x) / (2 * h);
  return qx - py;
}

export function numericDiv(field: VectorField, p: MathPoint, h = 0.01): number {
  const px = (field(p.x + h, p.y).x - field(p.x - h, p.y).x) / (2 * h);
  const qy = (field(p.x, p.y + h).y - field(p.x, p.y - h).y) / (2 * h);
  return px + qy;
}

export function samplePath(path: (t: number) => MathPoint, count: number): MathPoint[] {
  return Array.from({ length: count }, (_, i) => path(i / Math.max(1, count - 1)));
}

export function pathTangent(path: (t: number) => MathPoint, t: number): Vec2 {
  const h = 0.002;
  const a = path(Math.max(0, t - h));
  const b = path(Math.min(1, t + h));
  return unit(sub(b, a));
}

export function integrateWork(field: VectorField, points: MathPoint[], stop = points.length - 1): number {
  let total = 0;
  const last = Math.max(1, Math.min(stop, points.length - 1));
  for (let i = 1; i <= last; i += 1) {
    const a = points[i - 1];
    const b = points[i];
    const mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
    total += dot(field(mid.x, mid.y), sub(b, a));
  }
  return total;
}

export function gradientPotential(x: number, y: number): number {
  return 0.32 * x + 0.16 * y + Math.exp(-0.22 * ((x + 0.8) ** 2 + (y - 0.6) ** 2));
}

export function gradientField(x: number, y: number): Vec2 {
  const h = 0.002;
  return {
    x: (gradientPotential(x + h, y) - gradientPotential(x - h, y)) / (2 * h),
    y: (gradientPotential(x, y + h) - gradientPotential(x, y - h)) / (2 * h),
  };
}

