"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { AccentName, ThemeName } from "@/lib/colors";

export type Speed = 0.25 | 0.5 | 1 | 1.5 | 2;
export type ReducedMotion = "auto" | "on" | "off";
export type DetailLevel = "intuition" | "rigor";
export type AngleUnits = "rad" | "deg";

interface SettingsState {
  theme: ThemeName;
  accent: AccentName;
  speed: Speed;
  reducedMotion: ReducedMotion;
  fontScale: number;
  detailLevel: DetailLevel;
  angleUnits: AngleUnits;
  setTheme: (theme: ThemeName) => void;
  setAccent: (accent: AccentName) => void;
  setSpeed: (speed: Speed) => void;
  setReducedMotion: (value: ReducedMotion) => void;
  setFontScale: (scale: number) => void;
  setDetailLevel: (level: DetailLevel) => void;
  setAngleUnits: (units: AngleUnits) => void;
  effectiveReducedMotion: () => boolean;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set, get) => ({
      theme: "3b1b-dark",
      accent: "blue",
      speed: 1,
      reducedMotion: "auto",
      fontScale: 1,
      detailLevel: "intuition",
      angleUnits: "rad",
      setTheme: (theme) => set({ theme }),
      setAccent: (accent) => set({ accent }),
      setSpeed: (speed) => set({ speed }),
      setReducedMotion: (reducedMotion) => set({ reducedMotion }),
      setFontScale: (fontScale) => set({ fontScale }),
      setDetailLevel: (detailLevel) => set({ detailLevel }),
      setAngleUnits: (angleUnits) => set({ angleUnits }),
      effectiveReducedMotion: () => {
        const value = get().reducedMotion;
        if (value === "on") {
          return true;
        }
        if (value === "off" || typeof window === "undefined") {
          return false;
        }
        return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      },
    }),
    { name: "why-axis-settings" },
  ),
);
