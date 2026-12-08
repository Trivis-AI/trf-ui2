import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../lib/utils";

const segmentVariants = cva(
  "relative inline-flex items-center justify-center gap-2 whitespace-nowrap rounded font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 aria-checked:text-foreground [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      size: {
        sm: "h-7 px-2.5 text-xs",
        md: "h-8 px-3 text-sm",
      },
    },
    defaultVariants: { size: "md" },
  }
);

export interface SegmentedControlOption<T extends string = string> {
  value: T;
  label: React.ReactNode;
  /** Optional leading icon (Lucide). */
  icon?: React.ReactNode;
  disabled?: boolean;
}

export interface SegmentedControlProps<T extends string = string>
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange">,
    VariantProps<typeof segmentVariants> {
  options: SegmentedControlOption<T>[];
  value: T;
  onValueChange: (value: T) => void;
}

/**
 * A short row of mutually exclusive choices, one always selected (a radio group drawn as one
 * control). For two to four options that fit on a line; use `Select` beyond that and `Tabs`
 * when the choice swaps whole panels of content. Give it an `aria-label` or `aria-labelledby`.
 *
 * The selected state is one thumb that slides to the new option (no motion with
 * `prefers-reduced-motion`), so the eye follows the change instead of two segments swapping.
 */
export function SegmentedControl<T extends string = string>({
  options,
  value,
  onValueChange,
  size,
  className,
  ...props
}: SegmentedControlProps<T>) {
  const refs = React.useRef<(HTMLButtonElement | null)[]>([]);
  const root = React.useRef<HTMLDivElement>(null);
  const selected = options.findIndex((o) => o.value === value);
  // Where the thumb sits: the selected segment's box inside the track. Measured, because the
  // segments are as wide as their labels and may wrap to a second row.
  const [thumb, setThumb] = React.useState<{ x: number; y: number; w: number; h: number } | null>(null);
  React.useLayoutEffect(() => {
    const place = () => {
      const el = refs.current[selected];
      setThumb((prev) => {
        if (!el) return null;
        const next = { x: el.offsetLeft, y: el.offsetTop, w: el.offsetWidth, h: el.offsetHeight };
        return prev && prev.x === next.x && prev.y === next.y && prev.w === next.w && prev.h === next.h ? prev : next;
      });
    };
    place();
    if (typeof ResizeObserver === "undefined") return;
    // A label that changes width (another language, a font arriving) moves every segment.
    const watch = new ResizeObserver(place);
    if (root.current) watch.observe(root.current);
    refs.current.forEach((el) => el && watch.observe(el));
    return () => watch.disconnect();
  }, [selected, options.length, size]);
  const move = (from: number, step: number) => {
    const n = options.length;
    for (let i = 1; i <= n; i++) {
      const next = (from + step * i + n * i) % n;
      if (!options[next].disabled) {
        onValueChange(options[next].value);
        refs.current[next]?.focus();
        return;
      }
    }
  };
  return (
    <div
      ref={root}
      role="radiogroup"
      // w-fit: a column flex parent (Stack) would otherwise stretch the track past its segments.
      className={cn("relative inline-flex w-fit max-w-full flex-wrap gap-0.5 rounded-md bg-muted p-0.5", className)}
      {...props}
    >
      {thumb && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute left-0 top-0 rounded bg-background shadow-sm transition-[transform,width,height] duration-200 ease-out motion-reduce:transition-none"
          style={{ transform: `translate(${thumb.x}px, ${thumb.y}px)`, width: thumb.w, height: thumb.h }}
        />
      )}
      {options.map((option, i) => {
        const checked = option.value === value;
        return (
          <button
            key={option.value}
            ref={(el) => {
              refs.current[i] = el;
            }}
            type="button"
            role="radio"
            aria-checked={checked}
            tabIndex={checked ? 0 : -1}
            disabled={option.disabled}
            className={segmentVariants({ size })}
            onClick={() => onValueChange(option.value)}
            onKeyDown={(e) => {
              if (e.key === "ArrowRight" || e.key === "ArrowDown") {
                e.preventDefault();
                move(i, 1);
              } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
                e.preventDefault();
                move(i, -1);
              }
            }}
          >
            {option.icon}
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
