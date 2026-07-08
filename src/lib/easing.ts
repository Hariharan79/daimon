export type RateFunc = (t: number) => number;

export const linear: RateFunc = (t) => t;

export const smooth: RateFunc = (t) => {
  const s = 1 - t;
  return t ** 3 * (10 * s * s + 5 * s * t + t * t);
};

export const rushInto: RateFunc = (t) => 2 * smooth(0.5 * t);

export const rushFrom: RateFunc = (t) => 2 * smooth(0.5 * (t + 1)) - 1;

export const slowInto: RateFunc = (t) => Math.sqrt(1 - (1 - t) ** 2);

export const doubleSmooth: RateFunc = (t) =>
  t < 0.5 ? 0.5 * smooth(2 * t) : 0.5 * (1 + smooth(2 * t - 1));

export const thereAndBack: RateFunc = (t) => {
  const newT = t < 0.5 ? 2 * t : 2 * (1 - t);
  return smooth(newT);
};

export function thereAndBackWithPause(t: number, pauseRatio = 1 / 3): number {
  const a = 0.5 - pauseRatio / 2;
  const b = 0.5 + pauseRatio / 2;
  if (t < a) {
    return smooth(t / a);
  }
  if (t < b) {
    return 1;
  }
  return smooth((1 - t) / a);
}

function bezier(values: number[]): RateFunc {
  return (t) => {
    let points = values.slice();
    for (let n = points.length - 1; n > 0; n -= 1) {
      points = points.slice(0, n).map((value, index) => value + (points[index + 1] - value) * t);
    }
    return points[0];
  };
}

export function wiggle(t: number, wiggles = 2): number {
  return thereAndBack(t) * Math.sin(wiggles * Math.PI * t);
}

export function overshoot(t: number, pullFactor = 1.5): number {
  return bezier([0, 0, pullFactor, pullFactor, 1, 1])(t);
}

export function exponentialDecay(t: number, halfLife = 0.1): number {
  return 1 - Math.exp(-t / halfLife);
}
