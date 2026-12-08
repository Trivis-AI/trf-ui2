import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../lib/utils";
import { Badge } from "./ui/badge";

const columnVariants = cva("mx-auto flex w-full flex-col gap-6", {
  variants: {
    size: {
      sm: "max-w-xl",
      md: "max-w-3xl",
      lg: "max-w-5xl",
    },
  },
  defaultVariants: { size: "sm" },
});

export interface FocusLayoutProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof columnVariants> {
  /** Top bar, left: the product mark. */
  brand?: React.ReactNode;
  /** Top bar, middle: usually a `StepProgress`. */
  progress?: React.ReactNode;
  /** Top bar, right: small context chips (the company, the chosen plan) as `FocusLayoutChip`. */
  aside?: React.ReactNode;
  /** Bottom left of the page: quiet controls such as theme, language, sign out. */
  footer?: React.ReactNode;
  /**
   * Names what the column shows (a step id). When it changes the new content slides in from
   * the side it comes from, so a flow reads as moving along instead of jumping. Leave it
   * out for a page that is not a sequence. No motion with `prefers-reduced-motion`.
   */
  transitionKey?: React.Key;
  /** Which way the flow moved to get here. Default "forward". */
  direction?: "forward" | "back";
}

/**
 * A whole page for one task, without the app shell: a top bar, one centred column, quiet
 * controls bottom left. For flows where the menu would only distract (first-run setup,
 * a payment, a confirmation). Inside the shell use `Page`.
 */
export function FocusLayout({
  brand,
  progress,
  aside,
  footer,
  transitionKey,
  direction = "forward",
  size,
  className,
  children,
  ...props
}: FocusLayoutProps) {
  return (
    <div className={cn("flex min-h-dvh flex-col bg-background text-foreground", className)} {...props}>
      {/* Sized by the bar's own width (a container query), not the window's, so it also holds
          when the layout is embedded.
          Wide (80rem up): one row, three columns. The sides share what the progress leaves, so
          the progress sits in the middle of the page, over the column; a side is never narrower
          than what is in it, so chips that need more than their half push the progress aside
          instead of running over it.
          Narrower: brand and chips on one row, the progress centred on a row of its own. One
          row only fits a centred progress when both sides have room for the chips, hence the
          high threshold.
          A `StepProgress` keeps 2.75rem in front of its bars for the back chevron. Where there
          is room that part hangs out to the left, so the bars span the sm column exactly. */}
      <div className="@container border-b border-border bg-card">
        <header className="grid min-h-14 grid-cols-[auto_minmax(0,1fr)] items-center gap-x-6 gap-y-3 px-5 py-3 @7xl:grid-cols-[minmax(max-content,1fr)_minmax(0,38.75rem)_minmax(max-content,1fr)] @7xl:py-2">
          <div className="flex min-w-0 items-center">{brand}</div>
          <div
            className={cn(
              "order-last col-span-2 mx-auto w-full max-w-xl min-w-0 @7xl:order-none @7xl:col-span-1",
              "@3xl:has-[[data-step-progress]]:max-w-[38.75rem] @3xl:has-[[data-step-progress]]:-translate-x-[1.375rem]"
            )}
          >
            {progress}
          </div>
          <div className="flex min-w-0 items-center justify-end gap-2">{aside}</div>
        </header>
      </div>
      <main className="flex-1 overflow-x-clip px-5 py-10">
        <div
          key={transitionKey}
          className={cn(
            columnVariants({ size }),
            transitionKey != null && (direction === "back" ? "animate-step-in-back" : "animate-step-in")
          )}
        >
          {children}
        </div>
      </main>
      {footer != null && <footer className="flex items-center gap-1 px-5 py-4">{footer}</footer>}
    </div>
  );
}

export interface FocusLayoutChipProps extends React.HTMLAttributes<HTMLSpanElement> {
  /** A Lucide icon in front of the text. */
  icon?: React.ReactNode;
}

/**
 * A small fact in the top bar of `FocusLayout`: the company being set up, the plan chosen.
 * One line always; a long name is cut with an ellipsis (the full text is the `title`).
 */
export function FocusLayoutChip({ icon, className, children, title, ...props }: FocusLayoutChipProps) {
  return (
    <Badge
      variant="outline"
      title={title ?? (typeof children === "string" ? children : undefined)}
      className={cn("max-w-56 min-w-0 gap-1.5 py-1 font-normal", className)}
      {...props}
    >
      {icon}
      <span className="truncate">{children}</span>
    </Badge>
  );
}
