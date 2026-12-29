interface ThumbsUpRingProps {
  /** 0 to 1 — how far through the hold the player currently is. */
  progress: number;
  visible: boolean;
}

const RADIUS = 20;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

/** Overlay shown on the camera view while the player holds a thumbs-up to start or restart. */
export function ThumbsUpRing({ progress, visible }: ThumbsUpRingProps) {
  if (!visible) return null;

  return (
    <div className="absolute right-3 top-3 flex flex-col items-center gap-1">
      <svg width="48" height="48" viewBox="0 0 48 48" className="-rotate-90">
        <circle cx="24" cy="24" r={RADIUS} fill="rgba(0,0,0,0.45)" stroke="rgba(255,255,255,0.15)" strokeWidth="4" />
        <circle
          cx="24"
          cy="24"
          r={RADIUS}
          fill="none"
          stroke="#c9a361"
          strokeWidth="4"
          strokeLinecap="round"
          strokeDasharray={CIRCUMFERENCE}
          strokeDashoffset={CIRCUMFERENCE * (1 - progress)}
          className="transition-[stroke-dashoffset] duration-75 ease-linear"
        />
      </svg>
      {progress === 0 && (
        <span className="rounded-full bg-black/45 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white backdrop-blur-sm">
          👍 Hold to start
        </span>
      )}
    </div>
  );
}
