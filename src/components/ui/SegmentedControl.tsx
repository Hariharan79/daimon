"use client";

interface SegmentedControlProps<T extends string | number> {
  label: string;
  value: T;
  options: Array<{ label: string; value: T }>;
  onChange: (value: T) => void;
}

export function SegmentedControl<T extends string | number>({
  label,
  value,
  options,
  onChange,
}: SegmentedControlProps<T>) {
  return (
    <fieldset className="grid gap-2">
      <legend className="text-sm text-[var(--text-dim)]">{label}</legend>
      <div className="flex flex-wrap gap-1 rounded-md border border-[var(--border)] bg-[var(--bg-scene)] p-1">
        {options.map((option) => (
          <button
            key={String(option.value)}
            type="button"
            className="min-h-8 flex-1 rounded-md px-3 text-sm text-[var(--text)] transition data-[active=true]:bg-[var(--accent)] data-[active=true]:text-[var(--bg-page)]"
            data-active={option.value === value}
            onClick={() => onChange(option.value)}
          >
            {option.label}
          </button>
        ))}
      </div>
    </fieldset>
  );
}
