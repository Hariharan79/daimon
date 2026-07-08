export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function invLerp(a: number, b: number, value: number): number {
  return (value - a) / (b - a);
}

export function mapRange(
  value: number,
  inMin: number,
  inMax: number,
  outMin: number,
  outMax: number,
): number {
  return lerp(outMin, outMax, invLerp(inMin, inMax, value));
}

export function linspace(start: number, end: number, count: number): number[] {
  if (count <= 0) {
    return [];
  }
  if (count === 1) {
    return [start];
  }
  return Array.from({ length: count }, (_, index) => lerp(start, end, index / (count - 1)));
}

export function meshgrid(xs: number[], ys: number[]): Array<[number, number]> {
  return ys.flatMap((y) => xs.map((x) => [x, y] as [number, number]));
}

export function numericGradient(
  f: (x: number, y: number) => number,
  x: number,
  y: number,
  h = 1e-5,
): [number, number] {
  return [
    (f(x + h, y) - f(x - h, y)) / (2 * h),
    (f(x, y + h) - f(x, y - h)) / (2 * h),
  ];
}
