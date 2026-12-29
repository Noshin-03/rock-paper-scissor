import type { Gesture } from "./gesture";

/** A playable choice — unlike `Gesture`, this excludes "unclear". */
export type Choice = "rock" | "paper" | "scissors";
export type Outcome = "win" | "lose" | "tie";

const CHOICES: Choice[] = ["rock", "paper", "scissors"];
const BEATS: Record<Choice, Choice> = { rock: "scissors", paper: "rock", scissors: "paper" };

export const WIN_SCORE = 5;

/** The computer picks independently at random — it never sees the player's gesture. */
export function pickComputerChoice(): Choice {
  return CHOICES[Math.floor(Math.random() * CHOICES.length)];
}

/** Resolves a round from the player's point of view. */
export function resolveRound(player: Choice, computer: Choice): Outcome {
  if (player === computer) return "tie";
  return BEATS[player] === computer ? "win" : "lose";
}

/**
 * Takes the most common choice seen in a buffer of per-frame gesture
 * readings (collected during the last second of the countdown) and returns
 * it only if it was clear enough. Returns null when the buffer is too noisy
 * to trust, so the caller can replay the round instead of guessing.
 */
export function modeChoice(buffer: Array<Gesture | "none">): Choice | null {
  const counts: Record<Choice, number> = { rock: 0, paper: 0, scissors: 0 };
  for (const reading of buffer) {
    if (reading === "rock" || reading === "paper" || reading === "scissors") counts[reading]++;
  }

  let best: Choice | null = null;
  let bestCount = 0;
  for (const choice of CHOICES) {
    if (counts[choice] > bestCount) {
      best = choice;
      bestCount = counts[choice];
    }
  }

  const minClearSamples = Math.max(3, Math.ceil(buffer.length * 0.4));
  return bestCount >= minClearSamples ? best : null;
}
