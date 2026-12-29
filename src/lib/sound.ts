"use client";

/**
 * Small set of synthesized sound effects (Web Audio oscillators, no audio
 * files to fetch or ship) for the countdown and round outcomes.
 */

let audioCtx: AudioContext | null = null;
let muted = false;

export function setMuted(next: boolean): void {
  muted = next;
}

function getContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!audioCtx) {
    const AudioCtor = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    audioCtx = new AudioCtor();
  }
  if (audioCtx.state === "suspended") void audioCtx.resume();
  return audioCtx;
}

function tone(freq: number, startOffset: number, duration: number, type: OscillatorType = "sine", peakGain = 0.14) {
  if (muted) return;
  const ctx = getContext();
  if (!ctx) return;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.value = freq;

  const startTime = ctx.currentTime + startOffset;
  gain.gain.setValueAtTime(0, startTime);
  gain.gain.linearRampToValueAtTime(peakGain, startTime + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

  osc.connect(gain).connect(ctx.destination);
  osc.start(startTime);
  osc.stop(startTime + duration + 0.02);
}

export function playCountdownTick(): void {
  tone(440, 0, 0.1, "sine", 0.1);
}

export function playGoSound(): void {
  tone(660, 0, 0.2, "square", 0.14);
}

export function playWinSound(): void {
  tone(523.25, 0, 0.12);
  tone(659.25, 0.12, 0.12);
  tone(783.99, 0.24, 0.32);
}

export function playLoseSound(): void {
  tone(330, 0, 0.18, "sawtooth", 0.1);
  tone(220, 0.15, 0.32, "sawtooth", 0.1);
}

export function playTieSound(): void {
  tone(392, 0, 0.22, "triangle", 0.1);
}
