"use client";

import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { applyTheme } from "@/lib/colors";
import { useSettingsStore } from "@/state/settings";
import { SettingsDrawer } from "./SettingsDrawer";

export function AppShell({ children }: { children: ReactNode }) {
  const [settingsOpen, setSettingsOpen] = useState(false);
  const theme = useSettingsStore((state) => state.theme);
  const accent = useSettingsStore((state) => state.accent);
  const fontScale = useSettingsStore((state) => state.fontScale);

  useEffect(() => {
    applyTheme(theme, accent);
    document.documentElement.style.setProperty("--font-scale", String(fontScale));
  }, [accent, fontScale, theme]);

  return (
    <div className="flex min-h-dvh flex-col bg-[var(--bg-page)] text-[var(--text)]">
      <header className="sticky top-0 z-30 border-b border-[var(--border)] bg-[var(--bg-page)]/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 py-4">
          <Link href="/" className="font-heading text-xl font-semibold">
            <span>The Why </span>
            <span className="text-[var(--accent)]">Axis</span>
          </Link>
          <nav className="order-3 flex w-full items-center justify-between gap-2 text-xs text-[var(--text-dim)] sm:order-none sm:w-auto sm:justify-start sm:gap-5 sm:text-sm">
            <Link className="hover:text-[var(--text)]" href="/">
              Home
            </Link>
            <Link className="hover:text-[var(--text)]" href="/math53">
              Math 53
            </Link>
            <Link className="hover:text-[var(--text)]" href="/math3d">
              Math 3D
            </Link>
            <Link className="hover:text-[var(--text)]" href="/demo">
              Demo
            </Link>
          </nav>
          <button
            type="button"
            aria-label="Open settings"
            className="rounded-md border border-[var(--border)] px-3 py-2 text-lg leading-none text-[var(--text)] hover:border-[var(--accent)]"
            onClick={() => setSettingsOpen(true)}
          >
            ⚙
          </button>
        </div>
      </header>
      <main className="flex-1">{children}</main>
      <footer className="border-t border-[var(--border)] px-5 py-6 text-center text-sm text-[var(--text-dim)]">
        The Why Axis
      </footer>
      <SettingsDrawer open={settingsOpen} onClose={() => setSettingsOpen(false)} />
    </div>
  );
}
