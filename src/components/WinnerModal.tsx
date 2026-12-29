interface WinnerModalProps {
  open: boolean;
  playerWon: boolean;
  scores: { player: number; computer: number };
  onPlayAgain: () => void;
}

/** Full-screen modal shown once either side reaches the winning score. */
export function WinnerModal({ open, playerWon, scores, onPlayAgain }: WinnerModalProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex animate-fade-in items-center justify-center bg-bg-deep/80 p-5">
      <div className="animate-pop max-w-sm rounded-3xl border border-white/10 bg-panel p-9 text-center shadow-2xl">
        <div className="mb-2 text-5xl">{playerWon ? "🏆" : "💻"}</div>
        <h2 className="font-display text-3xl font-bold">{playerWon ? "You win the game!" : "Computer wins the game!"}</h2>
        <p className="mb-6 mt-1 font-extrabold text-ink-dim">
          {scores.player} — {scores.computer}
        </p>
        <button
          onClick={onPlayAgain}
          className="rounded-2xl bg-paper px-7 py-3 font-display text-lg font-semibold text-bg-deep shadow-[0_8px_0_0_#7d6336] transition active:translate-y-1.5 active:shadow-none"
        >
          Play Again
        </button>
      </div>
    </div>
  );
}
