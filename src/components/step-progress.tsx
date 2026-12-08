import * as React from "react";
import { ChevronLeft } from "lucide-react";
import { cn } from "../lib/utils";
import { tr } from "../lib/i18n";
import { Button } from "./ui/button";

export interface StepProgressStep {
  id: string;
  label: React.ReactNode;
}

export interface StepProgressProps extends React.HTMLAttributes<HTMLElement> {
  steps: StepProgressStep[];
  /** The `id` of the step the person is on. Steps before it show as done. */
  current: string;
  /** Shows a back chevron in front of the bars. Leave it out on the first step. */
  onBack?: () => void;
}

/**
 * Where the person is in a short linear flow: one bar and label per step, done steps in the
 * success tone, the current one in the text colour. Not clickable by design; `onBack` adds a
 * single back chevron. Meant for the top bar of `FocusLayout`. It fills the width it is given, so
 * give it one (a grid cell, a block): alone in a shrink-to-fit box it has no width. For an accordion of steps on one
 * page use `StepCard`.
 */
export function StepProgress({ steps, current, onBack, className, ...props }: StepProgressProps) {
  const at = Math.max(0, steps.findIndex((s) => s.id === current));
  return (
    <nav
      aria-label={tr("<trn-ui-step-progress>", "Progress")}
      data-step-progress=""
      className={cn("@container flex min-w-0 items-center gap-2", className)}
      {...props}
    >
      {onBack ? (
        <Button variant="ghost" size="icon" onClick={onBack} aria-label={tr("<trn-ui-step-back>", "Back")}>
          <ChevronLeft />
        </Button>
      ) : (
        // Keeps the bars where they are when the chevron appears on the second step.
        <span className="size-9 shrink-0" aria-hidden="true" />
      )}
      <ol className="flex min-w-0 flex-1 gap-1.5">
        {steps.map((step, i) => (
          <li
            key={step.id}
            aria-current={i === at ? "step" : undefined}
            className="flex min-w-0 flex-1 flex-col gap-1.5"
          >
            <span
              className={cn(
                "h-0.5 rounded-full transition-colors duration-300 motion-reduce:transition-none",
                i < at ? "bg-success" : i === at ? "bg-foreground" : "bg-border"
              )}
            />
            <span
              className={cn(
                "truncate text-xs transition-colors duration-300 motion-reduce:transition-none",
                i === at ? "font-medium text-foreground" : "text-muted-foreground",
                // By the component's own width: with little room only the current label shows.
                i !== at && "hidden @md:block"
              )}
            >
              {step.label}
            </span>
          </li>
        ))}
      </ol>
    </nav>
  );
}
