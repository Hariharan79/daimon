import { smooth, type RateFunc } from "../easing";

export interface TweenOptions {
  duration: number;
  rateFunc?: RateFunc;
  onUpdate: (alpha: number) => void;
  onComplete?: () => void;
}

export interface TweenHandle {
  duration: number;
  elapsed: number;
  done: boolean;
  update: (dt: number) => boolean;
  skipToEnd: () => void;
  reset: () => void;
}

export function tween(opts: TweenOptions): TweenHandle {
  const rateFunc = opts.rateFunc ?? smooth;
  const handle: TweenHandle = {
    duration: opts.duration,
    elapsed: 0,
    done: false,
    update(dt) {
      if (this.done) {
        return true;
      }
      this.elapsed = Math.min(this.duration, this.elapsed + dt);
      const raw = this.duration === 0 ? 1 : this.elapsed / this.duration;
      opts.onUpdate(rateFunc(raw));
      if (this.elapsed >= this.duration) {
        this.done = true;
        opts.onComplete?.();
      }
      return this.done;
    },
    skipToEnd() {
      this.elapsed = this.duration;
      this.done = true;
      opts.onUpdate(rateFunc(1));
      opts.onComplete?.();
    },
    reset() {
      this.elapsed = 0;
      this.done = false;
      opts.onUpdate(rateFunc(0));
    },
  };
  return handle;
}

type Step = TweenHandle | TweenHandle[] | { wait: number; elapsed: number };

export class Timeline {
  speed: number;
  private steps: Step[] = [];
  private index = 0;
  private complete = false;

  constructor(speed = 1) {
    this.speed = speed;
  }

  play(...items: TweenHandle[]): this {
    this.steps.push(items.length === 1 ? items[0] : items);
    return this;
  }

  wait(seconds: number): this {
    this.steps.push({ wait: seconds, elapsed: 0 });
    return this;
  }

  update(dt: number): boolean {
    if (this.complete) {
      return true;
    }
    const step = this.steps[this.index];
    if (!step) {
      this.complete = true;
      return true;
    }

    const scaledDt = dt * this.speed;
    let done = false;
    if (Array.isArray(step)) {
      done = step.every((item) => item.update(scaledDt));
    } else if ("wait" in step) {
      step.elapsed += scaledDt;
      done = step.elapsed >= step.wait;
    } else {
      done = step.update(scaledDt);
    }

    if (done) {
      this.index += 1;
    }
    return false;
  }

  reset(): void {
    this.index = 0;
    this.complete = false;
    this.steps.forEach((step) => {
      if (Array.isArray(step)) {
        step.forEach((item) => item.reset());
      } else if ("wait" in step) {
        step.elapsed = 0;
      } else {
        step.reset();
      }
    });
  }

  skipToEnd(): void {
    this.steps.forEach((step) => {
      if (Array.isArray(step)) {
        step.forEach((item) => item.skipToEnd());
      } else if ("wait" in step) {
        step.elapsed = step.wait;
      } else {
        step.skipToEnd();
      }
    });
    this.index = this.steps.length;
    this.complete = true;
  }
}

export function stagger<T>(items: T[], lagRatio = Math.min(4 / (items.length + 1), 0.2)): Array<{ item: T; start: number }> {
  return items.map((item, index) => ({ item, start: index * lagRatio }));
}
