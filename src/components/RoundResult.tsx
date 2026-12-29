import type { Choice, Outcome } from "@/lib/game";

const EMOJI: Record<Choice, string> = { rock: "✊", paper: "✋", scissors: "✌️" };

const BANNER: Record<Outcome, { text: string; className: string }> = {
  win: { text: "You win this round!", className: "text-scissors" },
  lose: { text: "Computer wins this round.", className: "text-rock" },
  tie: { text: "It's a tie!", className: "text-ink-dim" },
};

interface RoundResultProps {
  result: { player: Choice; computer: Choice; outcome: Outcome } | null;
  retryMessage: string | null;
  statusText: string;
}

/** The center stage of the game panel: idle prompt, retry notice, or the round's reveal. */
export function RoundResult({ result, retryMessage, statusText }: RoundResultProps) {
  if (retryMessage) {
    return (
      <div className="flex min-h-[170px] items-center justify-center text-center">
        <p className="animate-fade-in font-bold text-ink-dim">{retryMessage}</p>
      </div>
    );
  }

  if (result) {
    const banner = BANNER[result.outcome];
    return (
      <div className="flex min-h-[170px] flex-col items-center justify-center gap-4 text-center">
        <div className="flex items-center justify-center gap-4">
          <ChoiceDisplay choice={result.player} label="You" won={result.outcome === "win"} />
          <span className="font-display text-sm font-bold text-ink-dim">vs</span>
          <ChoiceDisplay choice={result.computer} label="Computer" won={result.outcome === "lose"} />
        </div>
        <p className={`animate-slide-up font-display text-2xl font-bold ${banner.className}`}>{banner.text}</p>
      </div>
    );
  }

  return (
    <div className="flex min-h-[170px] items-center justify-center text-center">
      <p className="font-bold text-ink-dim">{statusText}</p>
    </div>
  );
}

function ChoiceDisplay({ choice, label, won }: { choice: Choice; label: string; won: boolean }) {
  return (
    <div
      className={`flex flex-col items-center gap-1.5 rounded-2xl border px-5 py-3 transition-colors ${
        won ? "border-scissors/40 bg-scissors/10" : "border-white/10 bg-panel-2"
      }`}
    >
      <span className="animate-pop text-5xl">{EMOJI[choice]}</span>
      <span className="text-xs font-extrabold uppercase tracking-wide text-ink-dim">{label}</span>
    </div>
  );
}
