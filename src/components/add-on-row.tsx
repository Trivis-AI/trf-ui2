import * as React from "react";
import { Check } from "lucide-react";
import { cn } from "../lib/utils";
import { Switch } from "./ui/switch";

export interface AddOnRowProps {
  /** What is added ("Payroll"). */
  title: React.ReactNode;
  /** One line on what it is for. */
  description?: React.ReactNode;
  /** The figure, already formatted ("from 20,00 €"). */
  price?: React.ReactNode;
  /** Small text under the figure ("+ VAT a month"). */
  priceNote?: React.ReactNode;
  /**
   * Set when the extra is already part of what was chosen ("Included"): the row then shows
   * this text with a tick in place of the price and the switch, and cannot be toggled.
   */
  included?: React.ReactNode;
  checked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  disabled?: boolean;
  className?: string;
}

/**
 * One optional extra beside a plan, as a row: what it is on the left, what it costs and a
 * switch on the right. The whole row is the switch's label, so a click anywhere on it
 * toggles. Rows have no box of their own: stack them in a `Card` inside a
 * `divide-y divide-border` block. Controlled: the parent owns `checked` and adds the prices
 * up. An extra the plan already has is shown with `included` instead of a switch.
 */
export const AddOnRow = React.forwardRef<HTMLButtonElement, AddOnRowProps>(
  ({ title, description, price, priceNote, included, checked = false, onCheckedChange, disabled, className }, ref) => {
    const id = React.useId();
    const text = (
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="text-sm font-medium">{title}</span>
        {description != null && <span className="text-xs text-muted-foreground">{description}</span>}
      </span>
    );
    if (included != null) {
      return (
        <div className={cn("flex items-center gap-4 py-3 text-card-foreground", className)}>
          {text}
          <span className="flex shrink-0 items-center gap-1.5 text-sm text-success">
            <Check className="size-4" aria-hidden="true" />
            {included}
          </span>
        </div>
      );
    }
    return (
      <label
        htmlFor={id}
        className={cn("flex items-center gap-4 py-3 text-card-foreground", disabled ? "opacity-50" : "cursor-pointer", className)}
      >
        {text}
        {price != null && (
          <span className="flex shrink-0 flex-col items-end">
            <span className="text-sm font-medium tabular-nums">{price}</span>
            {priceNote != null && <span className="text-xs text-muted-foreground">{priceNote}</span>}
          </span>
        )}
        <Switch ref={ref} id={id} checked={checked} onCheckedChange={onCheckedChange} disabled={disabled} />
      </label>
    );
  }
);
AddOnRow.displayName = "AddOnRow";
