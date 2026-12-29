export type Gesture = "rock" | "paper" | "scissors" | "unclear";

/** A single hand landmark, normalized to [0, 1] within the camera frame. */
export interface Landmark {
  x: number;
  y: number;
}

// MediaPipe's 21-point hand model: index 0 is the wrist, and each finger is
// a (tip, pip) pair used below to decide whether that finger is extended.
const FINGERS = [
  { tip: 8, pip: 6 }, // index
  { tip: 12, pip: 10 }, // middle
  { tip: 16, pip: 14 }, // ring
  { tip: 20, pip: 18 }, // pinky
] as const;

const WRIST = 0;
const THUMB_TIP = 4;
const THUMB_MCP = 2;

function distance(a: Landmark, b: Landmark): number {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

/**
 * Classifies a hand's landmarks as rock, paper, or scissors.
 *
 * A finger counts as "extended" when its tip is farther from the wrist than
 * its pip joint, measured in straight-line distance. That's tolerant of the
 * hand being rotated or tilted toward the camera, unlike comparing raw y
 * coordinates, which only works when the hand is held upright.
 */
export function classifyGesture(landmarks: Landmark[]): Gesture {
  const wrist = landmarks[WRIST];
  const extended = FINGERS.map(
    ({ tip, pip }) => distance(wrist, landmarks[tip]) > distance(wrist, landmarks[pip]) * 1.1
  );
  const [index, middle, ring, pinky] = extended;
  const extendedCount = extended.filter(Boolean).length;

  if (extendedCount === 0) return "rock";
  if (extendedCount === 4) return "paper";
  if (index && middle && !ring && !pinky) return "scissors";
  return "unclear";
}

/**
 * True when the thumb is clearly extended upward with the other four
 * fingers folded — used as a hands-free "hold to start/restart" trigger.
 * Unlike classifyGesture, this does assume the hand is held roughly
 * upright, since "pointing up" is inherently about on-screen orientation.
 */
export function isThumbsUp(landmarks: Landmark[]): boolean {
  const wrist = landmarks[WRIST];
  const fingersFolded = FINGERS.every(
    ({ tip, pip }) => distance(wrist, landmarks[tip]) <= distance(wrist, landmarks[pip]) * 1.1
  );
  if (!fingersFolded) return false;

  const thumbExtended = distance(wrist, landmarks[THUMB_TIP]) > distance(wrist, landmarks[THUMB_MCP]) * 1.4;
  const thumbPointsUp = landmarks[THUMB_TIP].y < wrist.y - 0.08;
  return thumbExtended && thumbPointsUp;
}
