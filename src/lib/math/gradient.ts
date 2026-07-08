export interface Vec2 {
  x: number;
  y: number;
}

export type ScalarField = (x: number, y: number) => number;

export function numericGradient(f: ScalarField, x: number, y: number, h = 0.001): Vec2 {
  const step = Math.max(Math.abs(h), 1e-6);
  return {
    x: (f(x + step, y) - f(x - step, y)) / (2 * step),
    y: (f(x, y + step) - f(x, y - step)) / (2 * step),
  };
}

export function magnitude(v: Vec2): number {
  return Math.hypot(v.x, v.y);
}

export function normalize(v: Vec2): Vec2 {
  const len = magnitude(v);
  if (len < 1e-9) {
    return { x: 1, y: 0 };
  }
  return { x: v.x / len, y: v.y / len };
}

export function dot(a: Vec2, b: Vec2): number {
  return a.x * b.x + a.y * b.y;
}

export function directionalDerivative(f: ScalarField, point: Vec2, angle: number): number {
  const grad = numericGradient(f, point.x, point.y);
  return dot(grad, { x: Math.cos(angle), y: Math.sin(angle) });
}

export function gaussianMix(x: number, y: number): number {
  const left = 1.35 * Math.exp(-((x + 1.35) ** 2 + (y - 0.35) ** 2) / 1.35);
  const right = 1.05 * Math.exp(-((x - 1.2) ** 2 + (y + 0.75) ** 2) / 0.9);
  const valley = 0.9 * Math.exp(-((x - 0.1) ** 2 + (y + 0.1) ** 2) / 2.4);
  return left + right - valley + 0.08 * x;
}

export function saddleField(x: number, y: number): number {
  return 0.42 * (x * x - y * y) + 0.16 * x * y;
}
