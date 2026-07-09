import type { Complex } from "@/lib/math/complex";
import { quadraticRoots } from "@/lib/math/complex";
import type { Pt } from "./canvas";

export interface Matrix2 {
  a: number;
  b: number;
  c: number;
  d: number;
}

export interface SpringParams {
  m: number;
  k: number;
  c: number;
}

export function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

export function springRoots({ m, k, c }: SpringParams): [Complex, Complex] {
  return quadraticRoots(m, c, k);
}

export function dampingLabel({ m, k, c }: SpringParams): "underdamped" | "critical" | "overdamped" {
  const delta = c * c - 4 * m * k;
  if (Math.abs(delta) < 0.04) return "critical";
  return delta < 0 ? "underdamped" : "overdamped";
}

export function springPosition(t: number, { m, k, c }: SpringParams, x0 = 1, v0 = 0): number {
  const gamma = c / (2 * m);
  const omega0 = Math.sqrt(k / m);
  const delta = c * c - 4 * m * k;
  if (delta < -1e-5) {
    const wd = Math.sqrt(Math.max(1e-6, omega0 * omega0 - gamma * gamma));
    return Math.exp(-gamma * t) * (x0 * Math.cos(wd * t) + ((v0 + gamma * x0) / wd) * Math.sin(wd * t));
  }
  if (Math.abs(delta) <= 1e-5) {
    return Math.exp(-gamma * t) * (x0 + (v0 + gamma * x0) * t);
  }
  const [r1, r2] = springRoots({ m, k, c });
  const gap = r1.re - r2.re || 1e-6;
  const a = (v0 - r2.re * x0) / gap;
  const b = x0 - a;
  return a * Math.exp(r1.re * t) + b * Math.exp(r2.re * t);
}

export function sampleSpring(params: SpringParams, tMax = 10, samples = 260): Pt[] {
  return Array.from({ length: samples }, (_, index) => {
    const t = (tMax * index) / (samples - 1);
    return { x: t, y: springPosition(t, params) };
  });
}

function drivenAccel(t: number, x: number, v: number, omega: number, c: number, m = 1, k = 4, f0 = 1): number {
  return (f0 * Math.cos(omega * t) - c * v - k * x) / m;
}

export function simulateDriven(omega: number, c: number, tMax = 18, samples = 340): Pt[] {
  const dt = tMax / (samples - 1);
  let x = 0;
  let v = 0;
  return Array.from({ length: samples }, (_, index) => {
    const t = index * dt;
    const point = { x: t, y: x };
    const a1 = drivenAccel(t, x, v, omega, c);
    const k1x = v;
    const k1v = a1;
    const a2 = drivenAccel(t + dt / 2, x + (dt * k1x) / 2, v + (dt * k1v) / 2, omega, c);
    const a3 = drivenAccel(t + dt / 2, x + (dt * (v + (dt * k1v) / 2)) / 2, v + (dt * a2) / 2, omega, c);
    const a4 = drivenAccel(t + dt, x + dt * (v + (dt * a2) / 2), v + dt * a3, omega, c);
    x += (dt / 6) * (k1x + 2 * (v + (dt * k1v) / 2) + 2 * (v + (dt * a2) / 2) + (v + dt * a3));
    v += (dt / 6) * (k1v + 2 * a2 + 2 * a3 + a4);
    return point;
  });
}

export function resonanceAmplitude(omega: number, c: number, m = 1, k = 4, f0 = 1): number {
  const denom = Math.hypot(k - m * omega * omega, c * omega);
  return denom < 1e-4 ? Number.POSITIVE_INFINITY : f0 / denom;
}

export function eigenvalues(matrix: Matrix2): [Complex, Complex] {
  const trace = matrix.a + matrix.d;
  const det = matrix.a * matrix.d - matrix.b * matrix.c;
  return quadraticRoots(1, -trace, det);
}

export function classifyMatrix(matrix: Matrix2): string {
  const [l1, l2] = eigenvalues(matrix);
  const trace = matrix.a + matrix.d;
  const det = matrix.a * matrix.d - matrix.b * matrix.c;
  const disc = trace * trace - 4 * det;
  if (Math.abs(disc) < 0.05) {
    if (Math.abs(trace) < 0.04) return "neutral degenerate node";
    return trace < 0 ? "stable degenerate node" : "unstable degenerate node";
  }
  if (Math.abs(l1.im) > 0.04) {
    if (Math.abs(l1.re) < 0.04) return "center";
    return l1.re < 0 ? "stable spiral" : "unstable spiral";
  }
  if (l1.re * l2.re < 0) return "saddle";
  if (Math.abs(l1.re) < 0.04 && Math.abs(l2.re) < 0.04) return "neutral node";
  return l1.re < 0 && l2.re < 0 ? "stable node" : "unstable node";
}

export function realEigenvector(matrix: Matrix2, lambda: number): Pt {
  const x = Math.abs(matrix.b) > Math.abs(matrix.c) ? matrix.b : lambda - matrix.d;
  const y = Math.abs(matrix.b) > Math.abs(matrix.c) ? lambda - matrix.a : matrix.c;
  const length = Math.hypot(x, y) || 1;
  return { x: x / length, y: y / length };
}

export function matrixVector(matrix: Matrix2, p: Pt): Pt {
  return { x: matrix.a * p.x + matrix.b * p.y, y: matrix.c * p.x + matrix.d * p.y };
}

export function traceMatrixTrajectory(matrix: Matrix2, seed: Pt, steps = 360, dt = 0.018): Pt[] {
  let p = seed;
  const path: Pt[] = [];
  for (let i = 0; i < steps; i += 1) {
    path.push(p);
    const k1 = matrixVector(matrix, p);
    const k2 = matrixVector(matrix, { x: p.x + (dt * k1.x) / 2, y: p.y + (dt * k1.y) / 2 });
    const k3 = matrixVector(matrix, { x: p.x + (dt * k2.x) / 2, y: p.y + (dt * k2.y) / 2 });
    const k4 = matrixVector(matrix, { x: p.x + dt * k3.x, y: p.y + dt * k3.y });
    p = {
      x: p.x + (dt / 6) * (k1.x + 2 * k2.x + 2 * k3.x + k4.x),
      y: p.y + (dt / 6) * (k1.y + 2 * k2.y + 2 * k3.y + k4.y),
    };
    if (Math.hypot(p.x, p.y) > 6) break;
  }
  return path;
}
