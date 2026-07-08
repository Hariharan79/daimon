import { describe, expect, it } from "vitest";
import { directionalDerivative, numericGradient } from "./gradient";

describe("numericGradient", () => {
  it("approximates the gradient of a quadratic field", () => {
    const grad = numericGradient((x, y) => x * x + 3 * x * y - 2 * y, 1.5, -0.5);
    expect(grad.x).toBeCloseTo(1.5, 5);
    expect(grad.y).toBeCloseTo(2.5, 5);
  });

  it("matches a directional derivative with the gradient dot direction", () => {
    const value = directionalDerivative((x, y) => x * x + y * y, { x: 3, y: 4 }, Math.PI / 2);
    expect(value).toBeCloseTo(8, 5);
  });
});
