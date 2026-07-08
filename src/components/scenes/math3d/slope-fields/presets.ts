import type { SlopeFn } from "../shared/ode";

export type SlopePreset = "logistic" | "linear" | "sin" | "growth";

export const slopePresetOptions: Array<{ label: string; value: SlopePreset }> = [
  { label: "logistic in x", value: "logistic" },
  { label: "y'=x-y", value: "linear" },
  { label: "y'=sin(x)y", value: "sin" },
  { label: "y'=y", value: "growth" },
];

export function slopeFor(preset: SlopePreset): SlopeFn {
  if (preset === "logistic") return (_x, y) => 0.85 * y * (1 - y / 2.3);
  if (preset === "linear") return (x, y) => x - y;
  if (preset === "sin") return (x, y) => Math.sin(x) * y;
  return (_x, y) => y;
}

export function presetLabel(preset: SlopePreset): string {
  if (preset === "logistic") return "y' = 0.85y(1-y/2.3)";
  if (preset === "linear") return "y' = x-y";
  if (preset === "sin") return "y' = sin(x)y";
  return "y' = y";
}
