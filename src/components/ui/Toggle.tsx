"use client";

interface ToggleProps {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}

export function Toggle({ label, checked, onChange }: ToggleProps) {
  return (
    <label className="flex items-center justify-between gap-3 text-sm text-[var(--text)]">
      <span>{label}</span>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        className="relative h-6 w-11 rounded-full border border-[var(--border)] bg-[var(--bg-scene)] transition"
        onClick={() => onChange(!checked)}
      >
        <span
          className="absolute top-1 h-4 w-4 rounded-full bg-[var(--accent)] transition-transform"
          style={{ transform: checked ? "translateX(22px)" : "translateX(4px)" }}
        />
      </button>
    </label>
  );
}
