import Link from "next/link";

export default function Home() {
  return (
    <div className="mx-auto max-w-6xl px-5 py-16">
      <section className="max-w-3xl">
        <h1 className="font-heading text-5xl leading-tight text-[var(--text)] md:text-6xl">The Why Axis</h1>
        <p className="mt-5 text-lg leading-8 text-[var(--text-dim)]">
          A math-learning platform for seeing the reason behind the equation before memorizing the symbol.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            href="/demo"
            className="rounded-md bg-[var(--accent)] px-4 py-3 font-medium text-[var(--bg-page)] hover:brightness-110"
          >
            Open demo
          </Link>
          <Link
            href="/math53"
            className="rounded-md border border-[var(--border)] px-4 py-3 font-medium text-[var(--text)] hover:border-[var(--accent)]"
          >
            Math 53
          </Link>
          <Link
            href="/math3d"
            className="rounded-md border border-[var(--border)] px-4 py-3 font-medium text-[var(--text)] hover:border-[var(--accent)]"
          >
            Math 3D
          </Link>
        </div>
      </section>
      <section className="mt-16 grid gap-4 md:grid-cols-3">
        {["Visual-first explanations", "Interactive scenes", "Personal settings"].map((title) => (
          <article key={title} className="border border-[var(--border)] bg-[var(--bg-panel)] p-5">
            <h2 className="font-heading text-2xl text-[var(--text)]">{title}</h2>
            <p className="mt-3 text-sm leading-6 text-[var(--text-dim)]">
              Phase A establishes the visual system, engine, state, and primitives that later lessons build on.
            </p>
          </article>
        ))}
      </section>
    </div>
  );
}
