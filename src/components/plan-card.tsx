import * as React from "react";
import { Check } from "lucide-react";
import { cn } from "../lib/utils";

export interface PlanCardProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "name"> {
  name: React.ReactNode;
  /** Who the plan is for, one sentence. */
  description?: React.ReactNode;
  /** The figure, already formatted ("12,00 €"). */
  price: React.ReactNode;
  /** Small text after the figure ("a month + VAT"). */
  priceNote?: React.ReactNode;
  /** What is in the plan, one line each. */
  features?: React.ReactNode[];
  /** A short flag on the top edge ("Recommended"). */
  badge?: React.ReactNode;
  selected?: boolean;
  /**
   * Shown at the bottom of the card, under a rule: the add-ons switched on and the total.
   * Text only. The card is one button, so nothing in it can be clicked on its own.
   */
  children?: React.ReactNode;
}

/**
 * A plan to choose: name, who it is for, price, what is in it. A large radio option, like
 * `RadioCard`, for the one place where the options need a price and a feature list.
 * Controlled: the parent owns `selected`. Put the cards in a `role="radiogroup"` grid.
 */
export const PlanCard = React.forwardRef<HTMLButtonElement, PlanCardProps>(
  ({ name, description, price, priceNote, features, badge, selected, className, children, ...props }, ref) => (
    <button
      ref={ref}
      type="button"
      role="radio"
      aria-checked={selected}
      className={cn(
        "relative flex h-full w-full flex-col gap-3 rounded-lg border bg-card p-4 text-left text-card-foreground transition-colors",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        "disabled:pointer-events-none disabled:opacity-50",
        selected ? "border-primary ring-1 ring-primary" : "border-border hover:bg-accent",
        className
      )}
      {...props}
    >
      {badge != null && (
        <span className="absolute -top-2.5 left-4 rounded-full bg-warning px-2 py-0.5 text-xs font-medium text-warning-foreground">
          {badge}
        </span>
      )}
      <span className="flex flex-col gap-1">
        <span className="text-base font-semibold">{name}</span>
        {description != null && <span className="text-xs text-muted-foreground">{description}</span>}
      </span>
      <span className="flex flex-wrap items-baseline gap-x-1.5">
        <span className="text-2xl font-semibold tabular-nums tracking-tight">{price}</span>
        {priceNote != null && <span className="text-xs text-muted-foreground">{priceNote}</span>}
      </span>
      {features != null && features.length > 0 && (
        <span className="flex flex-col gap-1.5 text-sm">
          {features.map((feature, i) => (
            <span key={i} className="flex gap-2">
              <Check className="mt-0.5 size-4 shrink-0 text-success" />
              <span className="min-w-0">{feature}</span>
            </span>
          ))}
        </span>
      )}
      {children != null && (
        <span className="mt-auto flex flex-col gap-1.5 border-t border-border pt-3 text-sm">{children}</span>
      )}
    </button>
  )
);
PlanCard.displayName = "PlanCard";
