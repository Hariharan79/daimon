import { describe, expect, it } from "vitest";
import { smooth, thereAndBack } from "./easing";

describe("easing", () => {
  it("keeps smooth endpoints fixed", () => {
    expect(smooth(0)).toBe(0);
    expect(smooth(1)).toBe(1);
  });

  it("smooth is monotonic on [0, 1]", () => {
    let previous = smooth(0);
    for (let index = 1; index <= 100; index += 1) {
      const next = smooth(index / 100);
      expect(next).toBeGreaterThanOrEqual(previous);
      previous = next;
    }
  });

  it("thereAndBack is symmetric", () => {
    for (let index = 0; index <= 100; index += 1) {
      const t = index / 100;
      expect(thereAndBack(t)).toBeCloseTo(thereAndBack(1 - t), 12);
    }
  });
});
