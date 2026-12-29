interface CountdownProps {
  label: string;
}

/** Overlay shown over the camera during the 3-2-1-Show countdown. */
export function Countdown({ label }: CountdownProps) {
  return (
    <div className="absolute inset-0 flex items-center justify-center bg-bg-deep/40 backdrop-blur-[2px]">
      <span
        key={label}
        className="animate-pop font-display text-6xl font-bold text-white drop-shadow-[0_6px_18px_rgba(0,0,0,0.5)] motion-reduce:animate-none"
      >
        {label}
      </span>
    </div>
  );
}
