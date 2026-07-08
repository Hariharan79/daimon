"use client";

type PlayState = "play" | "pause" | "replay";

interface PlayButtonProps {
  state: PlayState;
  onClick: () => void;
}

export function PlayButton({ state, onClick }: PlayButtonProps) {
  const label = state === "play" ? "Play" : state === "pause" ? "Pause" : "Replay";
  return (
    <button
      type="button"
      className="inline-flex h-10 items-center justify-center rounded-md border border-[var(--border)] bg-[var(--accent)] px-4 font-medium text-[var(--bg-page)] transition hover:brightness-110"
      onClick={onClick}
    >
      {label}
    </button>
  );
}
