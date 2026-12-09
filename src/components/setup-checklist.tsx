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
   * Make the whole list fold away under its header (the ring and the title stay), in place
   * of closing it: pass `open` and `onOpenChange`. The header becomes the button, with a
   * chevron at its right end. Leave both out for a list that is always open.
   */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  /**
   * Lay the groups side by side where the list itself has the room (two from about 670 px,
   * three from about 1020 px), so a long list stays short on a wide page. The groups go
   * down each column in order, and the columns are balanced by how many rows each group
   * has, so a short group sits under another rather than leaving a gap beside a long one.
   * Opening an item does not move the groups. One column without it, and in a narrow
   * place either way.
   */
  columns?: boolean;
}

/** Column count for a list this wide, at 42rem and 64rem as the breakpoints. */
function columnsFor(width: number) {
  const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
  return width >= 64 * rem ? 3 : width >= 42 * rem ? 2 : 1;
}

/** How tall a group is, in rows: its label, its open items and its done line. */
function groupRows(group: React.ReactNode) {
  if (!React.isValidElement<{ children?: React.ReactNode }>(group)) return 0;
  let rows = 0.5;
  React.Children.forEach(group.props.children, (child) => {
    if (!React.isValidElement<{ items?: unknown[] }>(child)) return;
    if (child.type === SetupChecklistDone) rows += child.props.items?.length ? 1 : 0;
    else rows += 1;
  });
  return rows;
}

/**
 * Cut the groups, in order, into at most `count` runs whose tallest is as short as it can
 * be. A handful of groups, so every cut is tried.
 */
function balance<T>(groups: T[], weights: number[], count: number): T[][] {
  const n = groups.length;
  const gap = 0.5; // the space between two groups in one column, in rows
  const sum = (a: number, b: number) => weights.slice(a, b).reduce((x, y) => x + y, 0) + gap * Math.max(0, b - a - 1);
  // best[k][i]: the tallest column when the first i groups go into k columns.
  const best: number[][] = Array.from({ length: count + 1 }, () => Array<number>(n + 1).fill(Infinity));
  const cut: number[][] = Array.from({ length: count + 1 }, () => Array<number>(n + 1).fill(0));
  best[0][0] = 0;
  for (let k = 1; k <= count; k++) {
    for (let i = 0; i <= n; i++) {
      for (let j = 0; j <= i; j++) {
        const h = Math.max(best[k - 1][j], sum(j, i));
        if (h < best[k][i]) { best[k][i] = h; cut[k][i] = j; }
      }
    }
  }
  const out: T[][] = [];
  for (let k = count, i = n; k > 0; k--) {
    const j = cut[k][i];
    out.unshift(groups.slice(j, i));
    i = j;
  }
  return out.filter((c) => c.length > 0);
}

/**
 * A list of things to set up, with a ring that shows how far along it is. Compose it from
 * `SetupChecklistGroup` and `SetupChecklistItem`. It draws no card of its own: put it in a
 * `Card`, a popover or a page section.
 */
export function SetupChecklist({
  title, description, done, total, action, columns = false, open = true, onOpenChange, className, children, ...props
}: SetupChecklistProps) {
  const id = React.useId();
  const box = React.useRef<HTMLDivElement>(null);
  const [count, setCount] = React.useState(1);
  React.useLayoutEffect(() => {
    const el = box.current;
    if (!columns || !el) return;
    setCount(columnsFor(el.getBoundingClientRect().width));
    const watch = new ResizeObserver(([entry]) => setCount(columnsFor(entry.contentRect.width)));
    watch.observe(el);
    return () => watch.disconnect();
  }, [columns]);
  const groups = React.Children.toArray(children);
  const stacks = columns && count > 1 ? balance(groups, groups.map(groupRows), count) : null;
  const head = (
    <>
      <ProgressRing value={total > 0 ? done / total : 0}>
        {done}/{total}
      </ProgressRing>
      <div className="min-w-0 flex-1">
        <div className="text-lg font-semibold leading-tight">{title}</div>
        {description != null && <div className="text-sm text-muted-foreground">{description}</div>}
      </div>
    </>
  );
  return (
    <div ref={box} className={cn("flex flex-col gap-4", className)} {...props}>
      <div className="flex items-center gap-3">
        {onOpenChange ? (
          <button
            type="button"
            onClick={() => onOpenChange(!open)}
            aria-expanded={open}
            aria-controls={id}
            className="flex min-w-0 flex-1 items-center gap-3 rounded-md text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {head}
            <ChevronDown className={cn("size-5 shrink-0 text-muted-foreground transition-transform", open && "rotate-180")} />
          </button>
        ) : (
          head
        )}
        {action}
      </div>
      {open && (
        stacks ? (
          // The column count is worked out above, so the template is a style, not a class.
          <div id={id} className="grid items-start gap-x-8" style={{ gridTemplateColumns: `repeat(${count}, minmax(0, 1fr))` }}>
            {stacks.map((stack, i) => (
              <div key={i} className="flex min-w-0 flex-col gap-4">{stack}</div>
            ))}
          </div>
        ) : (
          <div id={id} className="flex flex-col gap-4">{children}</div>
        )
      )}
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
  /**
   * A button at the right end of the row, for an item that is one click and needs no
   * explaining. With it the row is a plain row: it does not open, and `hint`, `children`
   * and the open state are not used. Gone once the item is done.
   */
  action?: React.ReactNode;
}

export function SetupChecklistItem({
  title,
  done = false,
  hint,
  open: openProp,
  onOpenChange,
  className,
  children,
  action,
  ...props
}: SetupChecklistItemProps) {
  const [own, setOwn] = React.useState(false);
  const open = openProp ?? own;
  const id = React.useId();
  const toggle = () => {
    setOwn(!open);
    onOpenChange?.(!open);
  };
  const mark = done ? (
    <CircleCheck className="size-4 shrink-0 text-success" />
  ) : (
    <Circle className="size-4 shrink-0 text-muted-foreground" />
  );
  if (action != null) {
    // As tall as a row that opens (36 px), so a small button fits without moving the list.
    return (
      <li className={cn("flex min-h-9 items-center gap-3 py-0.5 text-sm", className)} {...props}>
        {mark}
        <span className={cn("min-w-0 flex-1 truncate font-medium", done && "font-normal text-muted-foreground")}>{title}</span>
        {!done && <span className="flex shrink-0 items-center">{action}</span>}
      </li>
    );
  }
  return (
    <li className={cn("flex flex-col", className)} {...props}>
      <button
        type="button"
        onClick={toggle}
        aria-expanded={children != null ? open : undefined}
        aria-controls={children != null ? id : undefined}
        className="flex w-full items-center gap-3 rounded py-2 text-left text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        {mark}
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
