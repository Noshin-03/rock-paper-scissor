import type { Gesture } from "@/lib/gesture";

const DISPLAY: Record<Gesture | "none", { emoji: string; label: string; color: string }> = {
  rock: { emoji: "✊", label: "Rock", color: "text-rock" },
  paper: { emoji: "✋", label: "Paper", color: "text-paper" },
  scissors: { emoji: "✌️", label: "Scissors", color: "text-scissors" },
  unclear: { emoji: "🤔", label: "Can't tell yet", color: "text-ink-dim" },
  none: { emoji: "🤷", label: "No hand detected", color: "text-ink-dim" },
};

interface GestureBadgeProps {
  gesture: Gesture | "none";
}

/** Shows the gesture currently being read, so the player can confirm the camera sees them correctly. */
export function GestureBadge({ gesture }: GestureBadgeProps) {
  const { emoji, label, color } = DISPLAY[gesture];

  return (
    <div
      className={`inline-flex items-center gap-2.5 rounded-full border border-white/10 bg-panel-2 py-2 pl-2.5 pr-4 font-bold shadow-inner transition-colors ${color}`}
    >
      <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white/5 text-xl drop-shadow-[0_0_8px_currentColor]">
        {emoji}
      </span>
      <span>{label}</span>
    </div>
  );
}
