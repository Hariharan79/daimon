"use client";

import { useState, type ReactNode } from "react";

interface PauseAndPonderProps {
  question: ReactNode;
  answer: ReactNode;
}

export function PauseAndPonder({ question, answer }: PauseAndPonderProps) {
  const [revealed, setRevealed] = useState(false);

  return (
    <section className="my-8 border border-[var(--border)] bg-[var(--bg-panel)] p-5">
      <h2 className="mb-2 font-heading text-xl text-[var(--text)]">Pause and ponder</h2>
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
