import { add, scale, type Vec } from "./vec";

export type OdeSystem<T extends Vec> = (t: number, state: T) => T;

export function rk4Step<T extends Vec>(f: OdeSystem<T>, t: number, state: T, dt: number): T {
  const k1 = f(t, state);
  const k2 = f(t + dt / 2, add(state, scale(k1, dt / 2)));
  const k3 = f(t + dt / 2, add(state, scale(k2, dt / 2)));
  const k4 = f(t + dt, add(state, scale(k3, dt)));

  return state.map(
    (value, index) => value + (dt / 6) * (k1[index] + 2 * k2[index] + 2 * k3[index] + k4[index]),
  ) as T;
}

export interface TracePoint<T extends Vec> {
  t: number;
  state: T;
}

export function rk4Trace<T extends Vec>(
  f: OdeSystem<T>,
  initial: T,
  t0: number,
  dt: number,
  steps: number,
): Array<TracePoint<T>> {
  const points: Array<TracePoint<T>> = [{ t: t0, state: initial }];
  let state = initial;
  let t = t0;
  for (let index = 0; index < steps; index += 1) {
    state = rk4Step(f, t, state, dt);
    t += dt;
    points.push({ t, state });
  }
  return points;
}

export function eulerTrace<T extends Vec>(
  f: OdeSystem<T>,
  initial: T,
  t0: number,
  dt: number,
  steps: number,
): Array<TracePoint<T>> {
  const points: Array<TracePoint<T>> = [{ t: t0, state: initial }];
  let state = initial;
  let t = t0;
  for (let index = 0; index < steps; index += 1) {
    state = add(state, scale(f(t, state), dt));
    t += dt;
    points.push({ t, state });
  }
  return points;
}
