"use client";

import { CameraView } from "@/components/CameraView";
import { GestureBadge } from "@/components/GestureBadge";
import { useHandGesture } from "@/hooks/useHandGesture";

export default function Home() {
  const { videoRef, canvasRef, status, errorMessage, gesture, handPresent, retry } = useHandGesture();

  return (
    <main className="mx-auto flex min-h-screen max-w-xl flex-col gap-6 p-6">
      <header className="text-center">
        <h1 className="font-display text-3xl font-semibold">Hand gesture detection</h1>
        <p className="mt-1 font-semibold text-ink-dim">Show rock, paper, or scissors to your camera.</p>
      </header>

      <CameraView videoRef={videoRef} canvasRef={canvasRef} status={status} errorMessage={errorMessage} onRetry={retry} />

      <div className="flex items-center justify-between gap-3">
        <GestureBadge gesture={gesture} />
        <span className="text-sm font-semibold text-ink-dim">{handPresent ? "Hand in frame" : "No hand in frame"}</span>
      </div>
    </main>
  );
}
