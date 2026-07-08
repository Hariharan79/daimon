"use client";

import { Katex } from "./Katex";

interface SliderProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (value: number) => void;
  formatValue?: (value: number) => string;
}

function maybeMath(label: string) {
  return /[\\^_=]/.test(label) ? <Katex tex={label} /> : label;
}

export function Slider({ label, value, min, max, step, onChange, formatValue }: SliderProps) {
  const percent = ((value - min) / (max - min)) * 100;
  return (
    <label className="grid gap-2 text-sm text-[var(--text)]">
      <span className="flex items-center justify-between gap-3">
        <span>{maybeMath(label)}</span>
        <span className="font-mono text-xs text-[var(--text-dim)]">{formatValue ? formatValue(value) : value}</span>
      </span>
      <input
        className="why-slider"
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        style={{ backgroundSize: `${percent}% 100%` }}
        onChange={(event) => onChange(Number(event.target.value))}
      />
    </label>
  );
}
