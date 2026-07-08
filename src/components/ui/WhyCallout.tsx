import { type ReactNode } from "react";

export function WhyCallout({ children }: { children: ReactNode }) {
  return (
    <section className="my-8 border-l-4 border-[var(--focus)] bg-[var(--why-bg)] px-5 py-4">
      <div className="mb-2 text-xs font-semibold uppercase tracking-wide text-[var(--focus)]">★ Why</div>
      <div className="text-[var(--text)]">{children}</div>
    </section>
  );
}
