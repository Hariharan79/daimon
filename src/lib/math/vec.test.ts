import { describe, expect, it } from "vitest";
import { add, cross, dot, lerp, norm, normalize, rotate2d, scale, sub } from "./vec";

describe("vec", () => {
  it("handles vector arithmetic", () => {
    expect(add([1, 2], [3, 4])).toEqual([4, 6]);
    expect(sub([3, 4], [1, 2])).toEqual([2, 2]);
    expect(scale([1, -2], 3)).toEqual([3, -6]);
    expect(dot([1, 2, 3], [4, 5, 6])).toBe(32);
  });

  it("computes 3d cross products", () => {
    expect(cross([1, 0, 0], [0, 1, 0])).toEqual([0, 0, 1]);
  });

  it("normalizes and rotates", () => {
    expect(norm([3, 4])).toBe(5);
    expect(normalize([3, 4])[0]).toBeCloseTo(0.6);
    expect(rotate2d([1, 0], Math.PI / 2)[1]).toBeCloseTo(1);
    expect(lerp([0, 0], [2, 4], 0.5)).toEqual([1, 2]);
  });
});
