interface ScoreboardProps {
  player: number;
  computer: number;
}

/** First-to-5 score display. */
export function Scoreboard({ player, computer }: ScoreboardProps) {
  return (
    <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3 rounded-2xl bg-panel-2 p-4">
      <div className="text-center">
        <div className="text-xs font-extrabold uppercase tracking-wide text-ink-dim">You</div>
        <div key={player} className="animate-pop font-display text-4xl font-bold tabular-nums text-scissors">
          {player}
        </div>
      </div>
      <div className="font-display text-ink-dim">vs</div>
      <div className="text-center">
        <div className="text-xs font-extrabold uppercase tracking-wide text-ink-dim">Computer</div>
        <div key={computer} className="animate-pop font-display text-4xl font-bold tabular-nums text-rock">
          {computer}
        </div>
      </div>
    </div>
  );
}
