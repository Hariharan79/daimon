import Link from "next/link";

export default function Math53Page() {
  return (
    <div className="mx-auto max-w-4xl px-5 py-16">
      <h1 className="font-heading text-5xl text-[var(--text)]">Math 53</h1>
      <p className="mt-4 text-lg leading-8 text-[var(--text-dim)]">
        Multivariable calculus lessons will land here in the lesson framework phase.
      </p>
      <Link className="mt-8 inline-block rounded-md bg-[var(--accent)] px-4 py-3 text-[var(--bg-page)]" href="/demo">
        View engine demo
      </Link>
    </div>
  );
}
