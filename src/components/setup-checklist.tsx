import * as React from "react";
import { ChevronDown, Circle, CircleCheck } from "lucide-react";
import { cn } from "../lib/utils";
import { ProgressRing } from "./progress-ring";

export interface SetupChecklistProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  title: React.ReactNode;
  /** Muted line under the title. */
  description?: React.ReactNode;
  /** How many items are done, and how many there are. Drives the ring. */
  done: number;
  total: number;
  /** Top right of the header: a close or collapse button, when the host wants one. */
  action?: React.ReactNode;
  /**
   * Lay the groups side by side where the list itself has the room (two from about 670 px,
   * three from about 1020 px), so a long list stays short on a wide page. One column
   * without it, and in a narrow place either way.
   */
  columns?: boolean;
}

/**
 * A list of things to set up, with a ring that shows how far along it is. Compose it from
 * `SetupChecklistGroup` and `SetupChecklistItem`. It draws no card of its own: put it in a
 * `Card`, a popover or a page section.
 */
export function SetupChecklist({ title, description, done, total, action, columns = false, className, children, ...props }: SetupChecklistProps) {
  return (
    <div className={cn("@container flex flex-col gap-4", className)} {...props}>
      <div className="flex items-center gap-3">
        <ProgressRing value={total > 0 ? done / total : 0}>
          {done}/{total}
        </ProgressRing>
        <div className="min-w-0 flex-1">
          <div className="text-lg font-semibold leading-tight">{title}</div>
          {description != null && <div className="text-sm text-muted-foreground">{description}</div>}
        </div>
        {action}
      </div>
      <div className={cn("grid grid-cols-[minmax(0,1fr)] items-start gap-x-8 gap-y-4", columns && "@2xl:grid-cols-2 @5xl:grid-cols-3")}>
        {children}
      </div>
    </div>
  );
}

export interface SetupChecklistGroupProps extends React.HTMLAttributes<HTMLDivElement> {
  label: React.ReactNode;
}

export function SetupChecklistGroup({ label, className, children, ...props }: SetupChecklistGroupProps) {
  return (
    <div className={cn("flex flex-col", className)} {...props}>
      <div className="pb-1 text-xs text-muted-foreground">{label}</div>
      <ul className="divide-y divide-border">{children}</ul>
    </div>
  );
}

export interface SetupChecklistItemProps extends Omit<React.HTMLAttributes<HTMLLIElement>, "title"> {
  title: React.ReactNode;
  done?: boolean;
  /** Short muted text on the right, such as how long the item takes ("2 min"). */
  hint?: React.ReactNode;
  /** Controlled open state. Leave both out and the item opens and closes by itself. */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** What shows when the item is open: a sentence and usually one button. */
  children?: React.ReactNode;
}

export function SetupChecklistItem({
  title,
  done = false,
  hint,
  open: openProp,
  onOpenChange,
  className,
  children,
  ...props
}: SetupChecklistItemProps) {
  const [own, setOwn] = React.useState(false);
  const open = openProp ?? own;
  const id = React.useId();
  const toggle = () => {
    setOwn(!open);
    onOpenChange?.(!open);
  };
  return (
    <li className={cn("flex flex-col", className)} {...props}>
      <button
        type="button"
        onClick={toggle}
        aria-expanded={children != null ? open : undefined}
        aria-controls={children != null ? id : undefined}
        className="flex w-full items-center gap-3 rounded py-2 text-left text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        {done ? (
          <CircleCheck className="size-4 shrink-0 text-success" />
        ) : (
          <Circle className="size-4 shrink-0 text-muted-foreground" />
        )}
        <span className={cn("min-w-0 flex-1 truncate font-medium", done && "font-normal text-muted-foreground")}>{title}</span>
        {hint != null && !done && <span className="shrink-0 text-xs text-muted-foreground">{hint}</span>}
        {children != null && (
          <ChevronDown className={cn("size-4 shrink-0 text-muted-foreground transition-transform", open && "rotate-180")} />
        )}
      </button>
      {children != null && open && (
        <div id={id} className="flex flex-col items-start gap-3 pb-3 pl-7 text-sm text-muted-foreground">
          {children}
        </div>
      )}
    </li>
  );
}

export interface SetupChecklistDoneProps extends React.HTMLAttributes<HTMLLIElement> {
  /** The titles of the group's done items. A title can be a link to where it is changed. */
  items: React.ReactNode[];
  /** What the tick stands for, read out before the titles ("Done"). */
  label: string;
}

/**
 * A group's done items in one line, in place of a row each: one tick, then the titles.
 * It goes last in a `SetupChecklistGroup`, after the items still to do. Draws nothing
 * when there are none.
 */
export function SetupChecklistDone({ items, label, className, ...props }: SetupChecklistDoneProps) {
  if (items.length === 0) return null;
  return (
    <li className={cn("flex items-start gap-3 py-2 text-sm text-muted-foreground", className)} {...props}>
      <CircleCheck className="mt-0.5 size-4 shrink-0 text-success" aria-hidden="true" />
      <span className="min-w-0 flex-1">
        <span className="sr-only">{label}: </span>
        {items.map((item, i) => (
          <React.Fragment key={i}>
            {i > 0 && ", "}
            {item}
          </React.Fragment>
        ))}
      </span>
    </li>
  );
}
