import { describe, expect, it } from "vitest";
import { rk4Trace } from "./ode";

describe("ode", () => {
  it("rk4 solves x'=x close to e^t", () => {
    const trace = rk4Trace((_t, [x]) => [x], [1], 0, 0.05, 20);
    const final = trace.at(-1);
    expect(final?.t).toBeCloseTo(1);
    expect(final?.state[0]).toBeCloseTo(Math.E, 5);
  });
});
