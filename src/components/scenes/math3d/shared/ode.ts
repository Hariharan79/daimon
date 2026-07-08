import type { Pt } from "./canvas";

export type SlopeFn = (x: number, y: number) => number;

function rk4Y(f: SlopeFn, x: number, y: number, h: number): number {
  const k1 = f(x, y);
  const k2 = f(x + h / 2, y + (h * k1) / 2);
  const k3 = f(x + h / 2, y + (h * k2) / 2);
  const k4 = f(x + h, y + h * k3);
  return y + (h / 6) * (k1 + 2 * k2 + 2 * k3 + k4);
}

export function traceSlopeSolution(
  f: SlopeFn,
  initial: Pt,
  xRange: [number, number],
  yRange: [number, number],
  h = 0.035,
): Pt[] {
  const forward: Pt[] = [initial];
  let x = initial.x;
  let y = initial.y;
  while (x < xRange[1] && y > yRange[0] - 1 && y < yRange[1] + 1) {
    y = rk4Y(f, x, y, h);
    x += h;
    forward.push({ x, y });
  }

  const backward: Pt[] = [];
  x = initial.x;
  y = initial.y;
  while (x > xRange[0] && y > yRange[0] - 1 && y < yRange[1] + 1) {
    y = rk4Y(f, x, y, -h);
    x -= h;
    backward.push({ x, y });
  }

  return [...backward.reverse(), ...forward];
}

export function eulerSolution(f: SlopeFn, initial: Pt, xEnd: number, h: number): Pt[] {
  const points: Pt[] = [initial];
  let x = initial.x;
  let y = initial.y;
  const step = Math.abs(h) * Math.sign(xEnd - initial.x);
  if (step === 0) return points;
  while ((step > 0 && x < xEnd) || (step < 0 && x > xEnd)) {
    const actual = Math.min(Math.abs(step), Math.abs(xEnd - x)) * Math.sign(step);
    y += actual * f(x, y);
    x += actual;
    points.push({ x, y });
  }
  return points;
}

export function sampleFunction(fn: (t: number) => number, tRange: [number, number], samples = 220): Pt[] {
  return Array.from({ length: samples }, (_, index) => {
    const t = tRange[0] + ((tRange[1] - tRange[0]) * index) / (samples - 1);
    return { x: t, y: fn(t) };
  });
}

export function logisticSolution(t: number, y0: number, k: number, m: number): number {
  if (Math.abs(y0) < 1e-9) return 0;
  const a = (m - y0) / y0;
  return m / (1 + a * Math.exp(-k * t));
}

export function coolingTemperature(t: number, initial: number, ambient: number, k: number): number {
  return ambient + (initial - ambient) * Math.exp(-k * t);
}
