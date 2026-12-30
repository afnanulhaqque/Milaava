import * as React from "react";
import { cn } from "@/lib/utils";

interface HoldToConfirmButtonProps {
  onConfirm: () => void;
  holdDurationMs?: number;
  children: React.ReactNode;
  holdingLabel?: string;
  confirmedLabel?: string;
  disabled?: boolean;
  className?: string;
  variant?: "danger" | "default";
}

export function HoldToConfirmButton({
  onConfirm,
  holdDurationMs = 1400,
  children,
  holdingLabel = "Hold to confirm...",
  confirmedLabel = "Cancelled",
  disabled = false,
  className,
  variant = "danger",
}: HoldToConfirmButtonProps) {
  const [holding, setHolding] = React.useState(false);
  const [confirmed, setConfirmed] = React.useState(false);
  const [progress, setProgress] = React.useState(0);
  const frameRef = React.useRef<number | null>(null);
  const startRef = React.useRef<number>(0);

  const stopHold = React.useCallback(() => {
    if (frameRef.current !== null) {
      cancelAnimationFrame(frameRef.current);
      frameRef.current = null;
    }
    setHolding(false);
    setProgress(0);
  }, []);

  const startHold = React.useCallback(() => {
    if (disabled || confirmed || holding) return;
    setHolding(true);
    startRef.current = performance.now();

    const tick = (now: number) => {
      const elapsed = now - startRef.current;
      const pct = Math.min(100, (elapsed / holdDurationMs) * 100);
      setProgress(pct);

      if (pct >= 100) {
        frameRef.current = null;
        setHolding(false);
        setConfirmed(true);
        onConfirm();
        return;
      }
      frameRef.current = requestAnimationFrame(tick);
    };

    frameRef.current = requestAnimationFrame(tick);
  }, [disabled, confirmed, holding, holdDurationMs, onConfirm]);

  React.useEffect(() => {
    return () => {
      if (frameRef.current !== null) cancelAnimationFrame(frameRef.current);
    };
  }, []);

  const isDanger = variant === "danger";

  return (
    <button
      type="button"
      disabled={disabled || confirmed}
      onPointerDown={startHold}
      onPointerUp={stopHold}
      onPointerLeave={stopHold}
      onPointerCancel={stopHold}
      onKeyDown={(e) => {
        if ((e.key === " " || e.key === "Enter") && !e.repeat) {
          e.preventDefault();
          startHold();
        }
      }}
      onKeyUp={(e) => {
        if (e.key === " " || e.key === "Enter") {
          stopHold();
        }
      }}
      aria-label={typeof children === "string" ? `${children} (press and hold)` : "Hold to confirm"}
      className={cn(
        "relative inline-flex items-center justify-center overflow-hidden rounded-md border px-3 py-1.5 text-xs font-medium select-none cursor-pointer transition-transform active:scale-[0.98] focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60 disabled:cursor-not-allowed",
        isDanger
          ? "border-rose-300 text-rose-700 hover:bg-rose-50 dark:border-rose-800 dark:text-rose-300 dark:hover:bg-rose-950/40"
          : "border-input text-foreground hover:bg-accent",
        className,
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute inset-y-0 left-0 transition-none",
          isDanger ? "bg-rose-500/25" : "bg-primary/20",
        )}
        style={{ width: `${progress}%` }}
      />
      <span className="relative z-10 flex items-center gap-1.5">
        {confirmed ? confirmedLabel : holding ? holdingLabel : children}
      </span>
    </button>
  );
}
