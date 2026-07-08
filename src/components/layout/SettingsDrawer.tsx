"use client";

import { applyTheme, type AccentName, type ThemeName } from "@/lib/colors";
import { useSettingsStore, type AngleUnits, type DetailLevel, type ReducedMotion, type Speed } from "@/state/settings";
import { SegmentedControl } from "../ui/SegmentedControl";
import { Slider } from "../ui/Slider";

interface SettingsDrawerProps {
  open: boolean;
  onClose: () => void;
}

const themes: Array<{ label: string; value: ThemeName }> = [
  { label: "3b1b", value: "3b1b-dark" },
  { label: "Midnight", value: "midnight" },
  { label: "Light", value: "light" },
  { label: "Contrast", value: "high-contrast" },
];

const accents: Array<{ label: string; value: AccentName }> = [
  { label: "Blue", value: "blue" },
  { label: "Teal", value: "teal" },
  { label: "Yellow", value: "yellow" },
  { label: "Green", value: "green" },
];

const speeds: Array<{ label: string; value: Speed }> = [
  { label: "0.25x", value: 0.25 },
  { label: "0.5x", value: 0.5 },
  { label: "1x", value: 1 },
  { label: "1.5x", value: 1.5 },
  { label: "2x", value: 2 },
];

export function SettingsDrawer({ open, onClose }: SettingsDrawerProps) {
  const settings = useSettingsStore();

  function setTheme(theme: ThemeName) {
    settings.setTheme(theme);
    applyTheme(theme, settings.accent);
  }

  function setAccent(accent: AccentName) {
    settings.setAccent(accent);
    applyTheme(settings.theme, accent);
  }

  return (
    <>
      <button
        type="button"
        aria-label="Close settings"
        className={`fixed inset-0 z-40 bg-[var(--bg-page)] transition-opacity ${open ? "opacity-70" : "pointer-events-none opacity-0"}`}
        onClick={onClose}
      />
      <aside
        className={`fixed right-0 top-0 z-50 h-dvh w-full max-w-sm border-l border-[var(--border)] bg-[var(--bg-panel)] p-5 shadow-2xl transition-transform ${open ? "translate-x-0" : "translate-x-full"}`}
        aria-hidden={!open}
      >
        <div className="mb-6 flex items-center justify-between gap-4">
          <h2 className="font-heading text-2xl text-[var(--text)]">Settings</h2>
          <button
            type="button"
            className="rounded-md border border-[var(--border)] px-3 py-1 text-sm text-[var(--text)]"
            onClick={onClose}
          >
            Close
          </button>
        </div>
        <div className="grid gap-5">
          <SegmentedControl label="Theme" value={settings.theme} options={themes} onChange={setTheme} />
          <SegmentedControl label="Accent" value={settings.accent} options={accents} onChange={setAccent} />
          <SegmentedControl label="Speed" value={settings.speed} options={speeds} onChange={settings.setSpeed} />
          <SegmentedControl
            label="Reduced motion"
            value={settings.reducedMotion}
            options={[
              { label: "Auto", value: "auto" as ReducedMotion },
              { label: "On", value: "on" as ReducedMotion },
              { label: "Off", value: "off" as ReducedMotion },
            ]}
            onChange={settings.setReducedMotion}
          />
          <Slider
            label="Font scale"
            value={settings.fontScale}
            min={0.9}
            max={1.3}
            step={0.05}
            formatValue={(value) => `${value.toFixed(2)}x`}
            onChange={(value) => {
              settings.setFontScale(value);
              document.documentElement.style.setProperty("--font-scale", String(value));
            }}
          />
          <SegmentedControl
            label="Detail"
            value={settings.detailLevel}
            options={[
              { label: "Intuition", value: "intuition" as DetailLevel },
              { label: "Rigor", value: "rigor" as DetailLevel },
            ]}
            onChange={settings.setDetailLevel}
          />
          <SegmentedControl
            label="Angles"
            value={settings.angleUnits}
            options={[
              { label: "Radians", value: "rad" as AngleUnits },
              { label: "Degrees", value: "deg" as AngleUnits },
            ]}
            onChange={settings.setAngleUnits}
          />
        </div>
      </aside>
    </>
  );
}
