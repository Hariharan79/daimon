"use client";

import { type ReactNode } from "react";
import { useSettingsStore } from "@/state/settings";

export function RigorBlock({ children }: { children: ReactNode }) {
  const detailLevel = useSettingsStore((state) => state.detailLevel);

  if (detailLevel !== "rigor") {
    return (
      <div className="my-5 inline-flex rounded-full border border-[var(--border)] bg-[var(--bg-panel)] px-3 py-1 text-sm text-[var(--text-dim)]">
        Full derivation available - switch to Rigor in settings
      </div>
    );
  }

  return <div className="my-6 border-l-2 border-[var(--accent)] pl-4 text-[var(--text)]">{children}</div>;
}
