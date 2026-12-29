"use client";

import type { CameraStatus } from "@/hooks/useHandGesture";

interface CameraViewProps {
  videoRef: React.RefObject<HTMLVideoElement>;
  canvasRef: React.RefObject<HTMLCanvasElement>;
  status: CameraStatus;
  errorMessage: string | null;
  onRetry: () => void;
}

/** The camera feed with a landmark overlay, plus loading/error states. */
export function CameraView({ videoRef, canvasRef, status, errorMessage, onRetry }: CameraViewProps) {
  return (
    <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl border-2 border-white/10 bg-bg-deep">
      {/* Hidden source element — the canvas below is what's actually shown, mirrored for a natural selfie view. */}
      <video ref={videoRef} playsInline muted className="hidden" />
      <canvas
        ref={canvasRef}
        className="h-full w-full -scale-x-100 object-cover"
        aria-label="Live camera feed with hand tracking overlay"
      />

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
                className="mt-2 rounded-xl bg-panel-2 px-5 py-2 font-display font-semibold shadow-[0_6px_0_0_#140c24] transition active:translate-y-1 active:shadow-none"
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
