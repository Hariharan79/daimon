import { describe, expect, it } from "vitest";
import { CoordinateSpace } from "./space";

describe("CoordinateSpace", () => {
  it("round-trips between math and pixel coordinates", () => {
    const space = new CoordinateSpace(1600, 800, 2);
    const point = { x: 1.25, y: -2.5 };
    const px = space.toPx(point);
    const back = space.toMath(px);
    expect(back.x).toBeCloseTo(point.x);
    expect(back.y).toBeCloseTo(point.y);
  });

  it("uses frame height of 8 units by default", () => {
    const space = new CoordinateSpace(1600, 800);
    expect(space.scalePx(8)).toBe(800);
    expect(space.frameWidth).toBe(16);
  });
});
