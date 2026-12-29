"use client";

import { FilesetResolver, HandLandmarker, type HandLandmarkerResult } from "@mediapipe/tasks-vision";
import { useEffect, useRef, useState } from "react";
import { classifyGesture, isThumbsUp, type Gesture } from "@/lib/gesture";

export type CameraStatus = "loading" | "ready" | "error";

interface UseHandGesture {
  videoRef: React.RefObject<HTMLVideoElement>;
  canvasRef: React.RefObject<HTMLCanvasElement>;
  status: CameraStatus;
  errorMessage: string | null;
  gesture: Gesture | "none";
  /** Mirrors `gesture` on every detected frame, even when the value repeats — use this to sample readings over time (e.g. during capture), since React skips re-renders for unchanged state. */
  gestureRef: React.MutableRefObject<Gesture | "none">;
  /** True on every frame a thumbs-up is detected — used to drive the hold-to-start/restart trigger. */
  thumbsUpRef: React.MutableRefObject<boolean>;
  handPresent: boolean;
  retry: () => void;
}

const MODEL_URL = "/models/hand_landmarker.task";
const WASM_DIR = "/wasm";

function describeCameraError(error: unknown): string {
  if (error instanceof DOMException) {
    if (error.name === "NotAllowedError" || error.name === "PermissionDeniedError") {
      return "Camera access was blocked. Allow camera access in your browser settings and try again.";
    }
    if (error.name === "NotFoundError" || error.name === "DevicesNotFoundError") {
      return "No camera was found on this device.";
    }
    if (error.name === "NotReadableError") {
      return "The camera is already in use by another app.";
    }
  }
  return "Couldn't access the camera. Check your browser's camera permissions and try again.";
}

/** Draws the current video frame, then the detected hand's landmarks on top of it. */
function drawFrame(
  ctx: CanvasRenderingContext2D,
  video: HTMLVideoElement,
  result: HandLandmarkerResult,
  width: number,
  height: number
) {
  ctx.clearRect(0, 0, width, height);
  ctx.drawImage(video, 0, 0, width, height);

  const connections: Array<[number, number]> = [
    [0, 1], [1, 2], [2, 3], [3, 4], // thumb
    [0, 5], [5, 6], [6, 7], [7, 8], // index
    [5, 9], [9, 10], [10, 11], [11, 12], // middle
    [9, 13], [13, 14], [14, 15], [15, 16], // ring
    [13, 17], [17, 18], [18, 19], [19, 20], // pinky
    [0, 17],
  ];

  for (const landmarks of result.landmarks) {
    ctx.strokeStyle = "#6fa98c";
    ctx.lineWidth = 4;
    ctx.lineCap = "round";
    ctx.shadowColor = "#6fa98c";
    ctx.shadowBlur = 6;
    for (const [a, b] of connections) {
      ctx.beginPath();
      ctx.moveTo(landmarks[a].x * width, landmarks[a].y * height);
      ctx.lineTo(landmarks[b].x * width, landmarks[b].y * height);
      ctx.stroke();
    }
    ctx.shadowBlur = 0;
    ctx.fillStyle = "#c9a361";
    for (const point of landmarks) {
      ctx.beginPath();
      ctx.arc(point.x * width, point.y * height, 4, 0, 2 * Math.PI);
      ctx.fill();
    }
  }
}

/**
 * Owns the camera stream and the MediaPipe HandLandmarker lifecycle, and
 * exposes the gesture currently seen on every frame. Everything here runs
 * on-device: the model and WASM runtime are served from /public, and no
 * video data ever leaves the browser.
 */
export function useHandGesture(): UseHandGesture {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [status, setStatus] = useState<CameraStatus>("loading");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [gesture, setGesture] = useState<Gesture | "none">("none");
  const gestureRef = useRef<Gesture | "none">("none");
  const thumbsUpRef = useRef(false);
  const [handPresent, setHandPresent] = useState(false);
  const [retryToken, setRetryToken] = useState(0);

  useEffect(() => {
    let cancelled = false;
    let stream: MediaStream | null = null;
    let handLandmarker: HandLandmarker | null = null;
    let rafId: number | null = null;

    async function start() {
      setStatus("loading");
      setErrorMessage(null);

      if (!navigator.mediaDevices?.getUserMedia) {
        setErrorMessage("This browser doesn't support camera access. Try a recent version of Chrome, Safari, or Edge.");
        setStatus("error");
        return;
      }

      try {
        const vision = await FilesetResolver.forVisionTasks(WASM_DIR);
        handLandmarker = await HandLandmarker.createFromOptions(vision, {
          baseOptions: { modelAssetPath: MODEL_URL, delegate: "GPU" },
          runningMode: "VIDEO",
          numHands: 1,
        });

        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: "user", width: { ideal: 640 }, height: { ideal: 480 } },
        });

        if (cancelled || !videoRef.current) return;
        const video = videoRef.current;
        video.srcObject = stream;
        await video.play();

        setStatus("ready");

        const loop = () => {
          if (cancelled || !handLandmarker || !videoRef.current) return;
          const canvas = canvasRef.current;
          const result = handLandmarker.detectForVideo(videoRef.current, performance.now());

          if (canvas) {
            canvas.width = videoRef.current.videoWidth;
            canvas.height = videoRef.current.videoHeight;
            const ctx = canvas.getContext("2d");
            if (ctx) drawFrame(ctx, videoRef.current, result, canvas.width, canvas.height);
          }

          if (result.landmarks.length > 0) {
            const detected = classifyGesture(result.landmarks[0]);
            gestureRef.current = detected;
            thumbsUpRef.current = isThumbsUp(result.landmarks[0]);
            setHandPresent(true);
            setGesture(detected);
          } else {
            gestureRef.current = "none";
            thumbsUpRef.current = false;
            setHandPresent(false);
            setGesture("none");
          }

          rafId = requestAnimationFrame(loop);
        };
        rafId = requestAnimationFrame(loop);
      } catch (error) {
        if (cancelled) return;
        console.error(error);
        setErrorMessage(describeCameraError(error));
        setStatus("error");
      }
    }

    start();

    return () => {
      cancelled = true;
      if (rafId !== null) cancelAnimationFrame(rafId);
      stream?.getTracks().forEach((track) => track.stop());
      handLandmarker?.close();
    };
  }, [retryToken]);

  return {
    videoRef,
    canvasRef,
    status,
    errorMessage,
    gesture,
    gestureRef,
    thumbsUpRef,
    handPresent,
    retry: () => setRetryToken((token) => token + 1),
  };
}
