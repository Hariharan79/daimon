export type Vec2 = [number, number];
export type Vec3 = [number, number, number];
export type Vec = Vec2 | Vec3;

export function add<T extends Vec>(a: T, b: T): T {
  return a.map((value, index) => value + b[index]) as T;
}

export function sub<T extends Vec>(a: T, b: T): T {
  return a.map((value, index) => value - b[index]) as T;
}

export function scale<T extends Vec>(v: T, scalar: number): T {
  return v.map((value) => value * scalar) as T;
}

export function dot(a: Vec, b: Vec): number {
  return a.reduce((sum, value, index) => sum + value * b[index], 0);
}

export function cross(a: Vec3, b: Vec3): Vec3 {
  return [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
  ];
}

export function norm(v: Vec): number {
  return Math.sqrt(dot(v, v));
}

export function normalize<T extends Vec>(v: T): T {
  const length = norm(v);
  return length === 0 ? ([...v] as T) : scale(v, 1 / length);
}

export function rotate2d(v: Vec2, angle: number): Vec2 {
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  return [v[0] * c - v[1] * s, v[0] * s + v[1] * c];
}

export function lerp<T extends Vec>(a: T, b: T, t: number): T {
  return a.map((value, index) => value + (b[index] - value) * t) as T;
}
