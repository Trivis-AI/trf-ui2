import * as React from "react";
import { cn } from "../lib/utils";

export interface ProgressRingProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Fill fraction, 0..1. Clamped. */
  value: number;
  /** Outer size in pixels. */
  size?: number;
  /** Ring thickness in pixels. */
  thickness?: number;
  /**
   * `current` draws the ring in the text colour of what it sits on, for a ring inside a
   * filled button or badge, where the primary tone would vanish into the fill. A full
   * ring then stays that colour too.
   */
  tone?: "default" | "current";
}

/**
 * A small ring that fills clockwise, with room for a short label in the middle ("2/15").
 * The round sibling of `Meter`. Full rings turn to the success tone.
 */
export function ProgressRing({ value, size = 48, thickness = 4, tone = "default", className, children, ...props }: ProgressRingProps) {
  const current = tone === "current";
  const frac = Math.min(1, Math.max(0, value));
  const r = (size - thickness) / 2;
  const c = 2 * Math.PI * r;
  return (
    <div
      role="meter"
      aria-valuemin={0}
      aria-valuemax={1}
      aria-valuenow={frac}
      className={cn("relative inline-grid shrink-0 place-items-center", className)}
      style={{ width: size, height: size }}
      {...props}
    >
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90" aria-hidden="true">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth={thickness} className={current ? "stroke-current opacity-30" : "stroke-muted"} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          strokeWidth={thickness}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - frac)}
          className={cn("transition-[stroke-dashoffset] duration-500", current ? "stroke-current" : frac >= 1 ? "stroke-success" : "stroke-primary")}
        />
      </svg>
      {children != null && (
        <span className="absolute inset-0 grid place-items-center text-xs font-medium tabular-nums">{children}</span>
      )}
    </div>
  );
}
