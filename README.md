# Rock Paper Scissors — Hand Gestures

Play rock, paper, scissors against the computer using hand gestures read from your camera. All video processing happens on your device; nothing is recorded or uploaded.

## Stack

- Next.js 14 (App Router) + TypeScript
- Tailwind CSS
- [@mediapipe/tasks-vision](https://developers.google.com/mediapipe) `HandLandmarker` for on-device hand tracking

## Getting started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) and allow camera access.

## How it works

- `src/lib/gesture.ts` classifies a detected hand's 21 landmarks into `rock`, `paper`, `scissors`, or `unclear`, using distances from the wrist (rotation-tolerant, no reliance on absolute hand orientation).
- `src/hooks/useHandGesture.ts` owns the camera and `HandLandmarker` lifecycle: requesting the webcam, running detection every frame, and exposing the live gesture plus any camera errors.
- `src/components/Game.tsx` is the game state machine: idle → countdown → reveal → game over. On "Start", it counts down "Rock, Paper, Scissor, Go!", samples your gesture during the final "Go!" word, and takes the most common reading. If no gesture is clear enough, the round replays automatically instead of guessing.
- `src/lib/game.ts` has the pure scoring logic (computer's random pick, win/lose/tie resolution, majority-vote helper) — no UI or browser APIs, easy to reason about on its own.

First to 5 points wins; **Play Again** resets the score.
