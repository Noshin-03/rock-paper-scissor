"use client";

import { useEffect, useRef, useState } from "react";
import { useHandGesture } from "@/hooks/useHandGesture";
import { modeChoice, pickComputerChoice, resolveRound, WIN_SCORE, type Choice, type Outcome } from "@/lib/game";
import { playCountdownTick, playGoSound, playLoseSound, playTieSound, playWinSound, setMuted } from "@/lib/sound";
import { CameraView } from "./CameraView";
import { Countdown } from "./Countdown";
import { GestureBadge } from "./GestureBadge";
import { RoundResult } from "./RoundResult";
import { Scoreboard } from "./Scoreboard";
import { WinnerModal } from "./WinnerModal";

type Phase = "idle" | "counting" | "retrying" | "revealing" | "gameover";

const COUNTDOWN_STEPS = ["Rock", "Paper", "Scissor", "Go!"];
const STEP_DURATION_MS = 850;
// Gesture readings are sampled from this step onward — "Go!", the final step.
const CAPTURE_FROM_STEP = 3;
// How often to sample the live gesture while capturing. Sampling on an
// interval (rather than reacting to gesture state changes) matters because
// React skips re-renders when a state update repeats the same value — which
// is exactly what happens when the player holds a steady gesture.
const SAMPLE_INTERVAL_MS = 80;
// How long a thumbs-up must be held to trigger start/restart, and how often
// the hold is checked.
const THUMBS_UP_HOLD_MS = 1000;
const THUMBS_UP_CHECK_MS = 50;

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function Game() {
  const { videoRef, canvasRef, status, errorMessage, gesture, gestureRef, thumbsUpRef, handPresent, retry } =
    useHandGesture();

  const [scores, setScores] = useState({ player: 0, computer: 0 });
  const [phase, setPhase] = useState<Phase>("idle");
  const [countdownLabel, setCountdownLabel] = useState(COUNTDOWN_STEPS[0]);
  const [retryMessage, setRetryMessage] = useState<string | null>(null);
  const [result, setResult] = useState<{ player: Choice; computer: Choice; outcome: Outcome } | null>(null);
  const [muted, setMutedState] = useState(false);
  const [thumbsUpProgress, setThumbsUpProgress] = useState(0);

  const bufferRef = useRef<Array<typeof gesture>>([]);
  const busyRef = useRef(false);
  const scoresRef = useRef(scores);
  scoresRef.current = scores;

  async function playRound() {
    if (busyRef.current) return;
    busyRef.current = true;

    setResult(null);
    setRetryMessage(null);
    setPhase("counting");
    bufferRef.current = [];

    let sampleId: ReturnType<typeof setInterval> | null = null;
    for (let i = 0; i < COUNTDOWN_STEPS.length; i++) {
      setCountdownLabel(COUNTDOWN_STEPS[i]);
      if (i === COUNTDOWN_STEPS.length - 1) playGoSound();
      else playCountdownTick();
      if (i === CAPTURE_FROM_STEP) {
        sampleId = setInterval(() => bufferRef.current.push(gestureRef.current), SAMPLE_INTERVAL_MS);
      }
      await wait(STEP_DURATION_MS);
    }
    if (sampleId) clearInterval(sampleId);

    const playerChoice = modeChoice(bufferRef.current);

    if (!playerChoice) {
      setPhase("retrying");
      setRetryMessage("Couldn't see a clear gesture — let's try that round again!");
      await wait(1400);
      busyRef.current = false;
      playRound();
      return;
    }

    const computerChoice = pickComputerChoice();
    const outcome = resolveRound(playerChoice, computerChoice);
    if (outcome === "win") playWinSound();
    else if (outcome === "lose") playLoseSound();
    else playTieSound();

    const nextScores = {
      player: scoresRef.current.player + (outcome === "win" ? 1 : 0),
      computer: scoresRef.current.computer + (outcome === "lose" ? 1 : 0),
    };

    setScores(nextScores);
    setResult({ player: playerChoice, computer: computerChoice, outcome });
    busyRef.current = false;

    if (nextScores.player >= WIN_SCORE || nextScores.computer >= WIN_SCORE) {
      await wait(900);
      setPhase("gameover");
    } else {
      setPhase("revealing");
    }
  }

  function resetGame() {
    setScores({ player: 0, computer: 0 });
    setResult(null);
    setRetryMessage(null);
    setPhase("idle");
  }

  function toggleMute() {
    const next = !muted;
    setMutedState(next);
    setMuted(next);
  }

  // Hold a thumbs-up for THUMBS_UP_HOLD_MS to start (phase "idle") or
  // restart (phase "gameover") the game hands-free. Only armed in those two
  // phases, so thumbs-up never fires mid-round.
  const canThumbsUpTrigger = status === "ready" && (phase === "idle" || phase === "gameover");
  useEffect(() => {
    if (!canThumbsUpTrigger) {
      setThumbsUpProgress(0);
      return;
    }

    let holdStart: number | null = null;
    const intervalId = setInterval(() => {
      if (!thumbsUpRef.current) {
        holdStart = null;
        setThumbsUpProgress(0);
        return;
      }

      if (holdStart === null) holdStart = Date.now();
      const progress = Math.min(1, (Date.now() - holdStart) / THUMBS_UP_HOLD_MS);
      setThumbsUpProgress(progress);

      if (progress >= 1) {
        holdStart = null;
        setThumbsUpProgress(0);
        if (phase === "gameover") resetGame();
        playRound();
      }
    }, THUMBS_UP_CHECK_MS);

    return () => clearInterval(intervalId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [canThumbsUpTrigger, phase]);

  const statusText = phase === "counting" ? "Get ready…" : "Press Start when you're ready.";
  const startLabel = phase === "revealing" ? "Next Round" : "Start";
  const startDisabled = status !== "ready" || phase === "counting" || phase === "retrying" || phase === "gameover";

  return (
    <main className="mx-auto flex min-h-screen max-w-6xl flex-col gap-7 p-4 sm:p-8">
      <header className="pt-2 text-center">
        <span className="inline-block rounded-full bg-panel-2 px-3 py-1 text-[11px] font-extrabold uppercase tracking-widest text-ink-dim">
          On-device camera AI
        </span>
        <h1 className="mt-3 font-display text-4xl font-semibold tracking-tight sm:text-5xl">
          <span className="text-rock">Rock</span> <span className="text-ink-dim">·</span>{" "}
          <span className="text-paper">Paper</span> <span className="text-ink-dim">·</span>{" "}
          <span className="text-scissors">Scissors</span>
        </h1>
        <p className="mx-auto mt-2 max-w-sm font-semibold text-ink-dim">
          Play with your hand, right from the camera. First to {WIN_SCORE} wins.
        </p>
      </header>

      <div className="grid gap-5 lg:grid-cols-[1.3fr_1fr] lg:items-start">
        <section className="rounded-[28px] border border-white/10 bg-panel p-4 shadow-2xl shadow-black/30 sm:p-5">
          <div className="relative">
            <CameraView
              videoRef={videoRef}
              canvasRef={canvasRef}
              status={status}
              errorMessage={errorMessage}
              onRetry={retry}
              thumbsUpProgress={thumbsUpProgress}
              thumbsUpVisible={canThumbsUpTrigger}
            />
            {phase === "counting" && <Countdown label={countdownLabel} />}
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <GestureBadge gesture={gesture} />
            <span className="text-sm font-semibold text-ink-dim">
              {handPresent ? "Hand in frame" : "No hand in frame"}
            </span>
          </div>

          <div className="mt-4 grid grid-cols-3 gap-2 text-center text-sm font-bold text-ink-dim">
            <div className="rounded-2xl bg-panel-2 p-3 transition-colors">
              <span className="mb-1 block text-2xl">✊</span>Rock — fist
            </div>
            <div className="rounded-2xl bg-panel-2 p-3 transition-colors">
              <span className="mb-1 block text-2xl">✋</span>Paper — open hand
            </div>
            <div className="rounded-2xl bg-panel-2 p-3 transition-colors">
              <span className="mb-1 block text-2xl">✌️</span>Scissors — two fingers
            </div>
          </div>
        </section>

        <section className="flex flex-col gap-4 rounded-[28px] border border-white/10 bg-panel p-4 shadow-2xl shadow-black/30 sm:p-5">
          <Scoreboard player={scores.player} computer={scores.computer} />

          <RoundResult result={result} retryMessage={retryMessage} statusText={statusText} />

          <div className="flex gap-3">
            <button
              onClick={playRound}
              disabled={startDisabled}
              className="flex-1 rounded-2xl bg-gradient-to-b from-paper to-[#a3824c] px-6 py-3.5 font-display text-lg font-semibold text-bg-deep shadow-[0_8px_0_0_#7d6336] transition active:translate-y-1.5 active:shadow-none disabled:cursor-not-allowed disabled:opacity-40 disabled:shadow-none disabled:active:translate-y-0"
            >
              {startLabel}
            </button>
            <button
              onClick={resetGame}
              className="rounded-2xl bg-panel-2 px-5 py-3.5 font-display font-semibold text-ink-dim shadow-[0_8px_0_0_#0a0c0f] transition hover:text-ink active:translate-y-1.5 active:shadow-none"
            >
              Reset
            </button>
            <button
              onClick={toggleMute}
              aria-label={muted ? "Unmute sound" : "Mute sound"}
              className="rounded-2xl bg-panel-2 px-4 py-3.5 text-xl shadow-[0_8px_0_0_#0a0c0f] transition active:translate-y-1.5 active:shadow-none"
            >
              {muted ? "🔇" : "🔊"}
            </button>
          </div>
        </section>
      </div>

      <footer className="mx-auto flex items-center gap-2 rounded-full bg-panel-2/60 px-4 py-2 text-xs font-bold text-ink-dim">
        <span aria-hidden="true">🔒</span>
        Hand tracking runs locally in your browser — your camera feed never leaves this device.
      </footer>

      <WinnerModal
        open={phase === "gameover"}
        playerWon={scores.player >= WIN_SCORE}
        scores={scores}
        onPlayAgain={resetGame}
      />
    </main>
  );
}
