import { describe, expect, it } from "vitest";
import { BLUE_E, COLORMAP_3B1B, RED, colormap } from "./colors";

describe("colors", () => {
  it("samples colormap endpoints", () => {
    expect(COLORMAP_3B1B).toEqual([BLUE_E, "#83C167", "#FFFF00", RED]);
    expect(colormap(0)).toBe(BLUE_E);
    expect(colormap(1)).toBe(RED);
  });
});
