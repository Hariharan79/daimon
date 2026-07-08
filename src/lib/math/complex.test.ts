import { describe, expect, it } from "vitest";
import { add, exp, mul, quadraticRoots } from "./complex";

describe("complex", () => {
  it("adds, multiplies, and exponentiates", () => {
    expect(add({ re: 1, im: 2 }, { re: 3, im: 4 })).toEqual({ re: 4, im: 6 });
    expect(mul({ re: 1, im: 2 }, { re: 3, im: 4 })).toEqual({ re: -5, im: 10 });
    expect(exp({ re: 0, im: Math.PI }).re).toBeCloseTo(-1);
  });

  it("finds real quadratic roots", () => {
    const [a, b] = quadraticRoots(1, -3, 2);
    expect(a.re).toBeCloseTo(2);
    expect(b.re).toBeCloseTo(1);
    expect(a.im).toBeCloseTo(0);
  });

  it("finds complex quadratic roots", () => {
    const [a, b] = quadraticRoots(1, 0, 1);
    expect(a.re).toBeCloseTo(0);
    expect(b.re).toBeCloseTo(0);
    expect(a.im).toBeCloseTo(1);
    expect(b.im).toBeCloseTo(-1);
  });
});
