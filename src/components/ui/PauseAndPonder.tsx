"use client";

import { useState, type ReactNode } from "react";

interface PauseAndPonderProps {
  question: ReactNode;
  answer: ReactNode;
}

export function PauseAndPonder({ question, answer }: PauseAndPonderProps) {
  const [revealed, setRevealed] = useState(false);

  return (
    <section className="my-8 border-l-4 border-[var(--accent)] bg-[var(--bg-panel)] px-5 py-4">
      <h2 className="mb-2 text-xs font-semibold uppercase tracking-wide text-[var(--accent)]">Pause and ponder</h2>
      <div className="text-[var(--text-dim)]">{question}</div>
      {revealed ? (
        <div className="mt-4 text-[var(--text)]">{answer}</div>
      ) : (
        <button
          type="button"
          className="mt-4 rounded-md border border-[var(--border)] px-3 py-2 text-sm text-[var(--text)] hover:border-[var(--accent)]"
          onClick={() => setRevealed(true)}
        >
          Reveal
        </button>
      )}
    </section>
  );
}
