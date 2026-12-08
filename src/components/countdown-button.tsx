import * as React from "react";
import { cn } from "../lib/utils";
import { Button, type ButtonProps } from "./ui/button";

export interface CountdownButtonProps extends Omit<ButtonProps, "variant" | "asChild"> {
  /** While true the button fills up and then presses itself. Turn it off on any sign of doubt. */
  running?: boolean;
  /** How long the count runs, in milliseconds. */
  durationMs?: number;
  /** Called once when the count runs out. A click before that is the ordinary `onClick`. */
  onElapsed: () => void;
}

function prefersReducedMotion(): boolean {
  return typeof window !== "undefined" && !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
}

/**
 * A primary button that presses itself: its background fills from left to right for
 * `durationMs`, then `onElapsed` fires. For a step where the next action is almost always
 * wanted and waiting for a click is the slow part.
 *
 * The parent owns `running` and must turn it off when the person does anything that shows
 * they are still deciding. With reduced motion set on the device the button never presses
 * itself: it is a plain primary button.
 */
export const CountdownButton = React.forwardRef<HTMLButtonElement, CountdownButtonProps>(
  ({ running = false, durationMs = 5000, onElapsed, className, children, ...props }, ref) => {
    const elapsed = React.useRef(onElapsed);
    elapsed.current = onElapsed;
    const counting = running && !props.disabled && !prefersReducedMotion();

    React.useEffect(() => {
      if (!counting) return;
      const timer = window.setTimeout(() => elapsed.current(), durationMs);
      return () => window.clearTimeout(timer);
    }, [counting, durationMs]);

    return (
      <Button
        ref={ref}
        variant="primary"
        data-counting={counting || undefined}
        className={cn(counting && "relative isolate overflow-hidden bg-primary/70 hover:bg-primary/70", className)}
        {...props}
      >
        {counting && (
          <span
            aria-hidden="true"
            className="absolute inset-0 -z-10 origin-left animate-countdown-fill bg-primary"
            style={{ animationDuration: `${durationMs}ms` }}
          />
        )}
        {children}
      </Button>
    );
  }
);
CountdownButton.displayName = "CountdownButton";
