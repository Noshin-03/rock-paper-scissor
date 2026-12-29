"use client";

import type { CameraStatus } from "@/hooks/useHandGesture";
import { ThumbsUpRing } from "./ThumbsUpRing";

interface CameraViewProps {
  videoRef: React.RefObject<HTMLVideoElement>;
  canvasRef: React.RefObject<HTMLCanvasElement>;
  status: CameraStatus;
  errorMessage: string | null;
  onRetry: () => void;
  thumbsUpProgress: number;
  thumbsUpVisible: boolean;
}

/** The camera feed with a landmark overlay, plus loading/error states. */
export function CameraView({
  videoRef,
  canvasRef,
  status,
  errorMessage,
  onRetry,
  thumbsUpProgress,
  thumbsUpVisible,
}: CameraViewProps) {
  return (
    <div
      className={`relative aspect-[4/3] w-full overflow-hidden rounded-2xl bg-bg-deep ring-2 transition-colors ${
        status === "ready" ? "ring-scissors/50" : "ring-white/10"
      }`}
    >
      {/* Hidden source element — the canvas below is what's actually shown, mirrored for a natural selfie view. */}
      <video ref={videoRef} playsInline muted className="hidden" />
      <canvas
        ref={canvasRef}
        className="h-full w-full -scale-x-100 object-cover"
        aria-label="Live camera feed with hand tracking overlay"
      />

      {status === "ready" && (
        <div className="absolute left-3 top-3 flex items-center gap-1.5 rounded-full bg-black/45 px-2.5 py-1 backdrop-blur-sm">
          <span className="pulse-dot h-2 w-2 rounded-full bg-scissors" />
          <span className="text-xs font-bold uppercase tracking-wide text-white">Live</span>
        </div>
      )}

      <ThumbsUpRing progress={thumbsUpProgress} visible={thumbsUpVisible} />

      {status !== "ready" && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-bg-deep/95 p-6 text-center">
          {status === "loading" && (
            <>
              <div className="text-4xl animate-pulse">📷</div>
              <p className="font-semibold">Starting camera…</p>
              <p className="max-w-xs text-sm font-medium text-ink-dim">
                Allow camera access to play. Everything is processed on your device — nothing is recorded or
                uploaded.
              </p>
            </>
          )}
          {status === "error" && (
            <>
              <div className="text-4xl">🚫</div>
              <p className="font-semibold">Camera unavailable</p>
              <p className="max-w-xs text-sm font-medium text-ink-dim">{errorMessage}</p>
              <button
                onClick={onRetry}
                className="mt-2 rounded-xl bg-panel-2 px-5 py-2 font-display font-semibold shadow-[0_6px_0_0_#0a0c0f] transition active:translate-y-1 active:shadow-none"
              >
                Try again
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}
