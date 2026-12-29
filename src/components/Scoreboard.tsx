import { WIN_SCORE } from "@/lib/game";

interface ScoreboardProps {
  player: number;
  computer: number;
}

/** First-to-5 score display. */
export function Scoreboard({ player, computer }: ScoreboardProps) {
  return (
    <div className="relative overflow-hidden rounded-2xl bg-panel-2 p-5">
      <div className="absolute left-1/2 top-2 -translate-x-1/2 rounded-full bg-bg-deep/60 px-3 py-0.5 text-[10px] font-extrabold uppercase tracking-widest text-ink-dim">
        First to {WIN_SCORE}
      </div>
      <div className="mt-4 grid grid-cols-[1fr_auto_1fr] items-center gap-3">
        <ScoreSide icon="🧑" label="You" value={player} colorClass="text-scissors" />
        <div className="font-display text-sm font-bold text-ink-dim">vs</div>
        <ScoreSide icon="🤖" label="Computer" value={computer} colorClass="text-rock" />
      </div>
    </div>
  );
}

function ScoreSide({
  icon,
  label,
  value,
  colorClass,
}: {
  icon: string;
  label: string;
  value: number;
  colorClass: string;
}) {
  return (
    <div className="flex flex-col items-center gap-1">
      <span className="text-lg">{icon}</span>
      <div key={value} className={`animate-pop font-display text-4xl font-bold tabular-nums ${colorClass}`}>
        {value}
      </div>
      <div className="text-xs font-extrabold uppercase tracking-wide text-ink-dim">{label}</div>
    </div>
  );
}
