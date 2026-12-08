import * as React from "react";
import { cn } from "../../lib/utils";
import { tr } from "../../lib/i18n";

/**
 * Low-level, dependency-free table primitives. Use these for simple/static tables.
 * For sorting/filtering/column-reorder/inline-edit, use DataTable (TanStack).
 */

/* ------------------------------------------------------------ column widths
 *
 * A table people may resize: `columns` names the rendered columns, each
 * `<TableHead column="id">` gets a drag handle on its right edge, and the
 * result comes back through `onColumnWidthsChange` (keep it with
 * useColumnLayout, which remembers it per browser).
 *
 * Dragging a handle moves width across that edge: the column beside it grows
 * and the columns on the other side give the width up, the nearest first. The
 * table keeps its width, so the handle stays under the pointer and the page
 * does not start to scroll sideways. The last column has no handle.
 *
 * Until somebody drags, nothing changes: the table keeps its automatic layout.
 * The first drag measures every column as rendered and from then on the table
 * is `table-layout: fixed` with a <colgroup>. Widths are stored as weights (the
 * pixel widths at the time of the drag) and resolved against the container on
 * every render, so the table still follows a narrower or wider screen; it
 * starts to scroll sideways only when every column is down to
 * `minColumnWidth`.
 */

interface ResizeSession {
  move: (dx: number) => void;
  end: () => void;
}

interface TableSizing {
  canResize: (column: string) => boolean;
  start: (column: string) => ResizeSession | null;
  reset: () => void;
  resizing: string | null;
}

const TableSizingContext = React.createContext<TableSizing | null>(null);

const NO_FIXED: Record<string, number> = {};

const round1 = (n: number) => Math.round(n * 10) / 10;

interface ResolvedWidths {
  /** Pixel width per rendered column. */
  px: Record<string, number>;
  /** Pixels one unit of weight is worth right now, for the columns not on screen. */
  scale: number;
  /** The table's width: the container's, or more when every column is at its minimum. */
  total: number;
}

function resolveWidths(
  columns: string[],
  fixed: Record<string, number>,
  weights: Record<string, number>,
  containerWidth: number,
  min: number
): ResolvedWidths {
  const flex = columns.filter((id) => !(id in fixed));
  const known = flex.map((id) => weights[id]).filter((w) => w > 0);
  // A column with no weight yet (shown after the others were sized, or new
  // in this release) takes the average, so it arrives at a sensible width.
  const average = known.length ? known.reduce((a, b) => a + b, 0) / known.length : 1;
  const w = flex.map((id) => (weights[id] > 0 ? weights[id] : average));
  const sum = w.reduce((a, b) => a + b, 0) || 1;
  const fixedPx = columns.reduce((a, id) => a + (fixed[id] ?? 0), 0);
  const target = containerWidth - fixedPx;

  // Wider than the weights: every column grows in proportion. Narrower: they
  // shrink in proportion too, but none below its floor, so a column that was
  // already narrow ("#", a quantity) keeps its figures while the wide ones
  // give way. Once all are at their floor the table stops and scrolls.
  const floors = w.map((x) => Math.min(x, min));
  const out = w.map(() => 0);
  const held = w.map(() => false);
  let avail = Math.max(target, floors.reduce((a, b) => a + b, 0));
  let open = sum;
  for (let pass = 0; pass <= w.length; pass++) {
    const scale = open > 0 ? avail / open : 0;
    let again = false;
    w.forEach((x, i) => {
      if (held[i]) return;
      if (x * scale < floors[i]) {
        held[i] = true;
        out[i] = floors[i];
        avail -= floors[i];
        open -= x;
        again = true;
      } else {
        out[i] = x * scale;
      }
    });
    if (!again) break;
  }
  const px: Record<string, number> = {};
  for (const id of columns) if (id in fixed) px[id] = fixed[id];
  let total = fixedPx;
  flex.forEach((id, i) => {
    px[id] = out[i];
    total += out[i];
  });
  return { px, scale: (total - fixedPx) / sum, total };
}

function useElementWidth(ref: React.RefObject<HTMLElement | null>, active: boolean): number {
  const [width, setWidth] = React.useState(0);
  React.useLayoutEffect(() => {
    const el = ref.current;
    if (!active || !el) return;
    const measure = () => setWidth(el.clientWidth);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref, active]);
  return width;
}

export interface TableProps extends React.HTMLAttributes<HTMLTableElement> {
  /** Extra classes for the overflow wrapper (e.g. `xl:overflow-x-visible` so sticky headers work). */
  containerClassName?: string;
  /**
   * The rendered columns' ids, left to right, one per `<th>` of the header row
   * (hidden columns left out). Needed for `columnWidths`.
   */
  columns?: string[];
  /** Dragged widths by column id (weights, see above). Empty or absent: automatic layout. */
  columnWidths?: Record<string, number>;
  /**
   * Makes the columns resizable: every `<TableHead column>` but the last gets a
   * drag handle. Called once per drag, on release; `{}` (a double-click on a
   * handle) means back to automatic widths.
   */
  onColumnWidthsChange?: (widths: Record<string, number>) => void;
  /**
   * Columns that keep a set pixel width once the table is sized and never
   * resize, e.g. a pinned actions column: `{ actions: 96 }`.
   */
  fixedColumns?: Record<string, number>;
  /** Narrowest a column can be dragged or squeezed, in px. Default 40. */
  minColumnWidth?: number;
}

function Table({
  className,
  containerClassName,
  columns,
  columnWidths,
  onColumnWidthsChange,
  fixedColumns = NO_FIXED,
  minColumnWidth = 40,
  style,
  children,
  ...props
}: TableProps) {
  const wrapRef = React.useRef<HTMLDivElement>(null);
  // Weights while a drag is in flight; committed to the caller on release, so
  // a stored layout is written once per drag and not once per pixel.
  const [drag, setDrag] = React.useState<{ column: string; weights: Record<string, number> } | null>(null);

  const weights = drag?.weights ?? columnWidths;
  const sized =
    !!columns && !!weights && columns.some((id) => !(id in fixedColumns) && weights[id] > 0);
  const containerWidth = useElementWidth(wrapRef, sized);
  const resolved =
    sized && columns && weights
      ? resolveWidths(columns, fixedColumns, weights, containerWidth, minColumnWidth)
      : null;

  // Everything the handles need, read at drag time rather than captured.
  const live = React.useRef({ columns, columnWidths, fixedColumns, resolved, minColumnWidth, onColumnWidthsChange });
  live.current = { columns, columnWidths, fixedColumns, resolved, minColumnWidth, onColumnWidthsChange };

  const sizing = React.useMemo<TableSizing | null>(() => {
    if (!columns || !onColumnWidthsChange) return null;
    // The flexible columns on each side of a column's right edge.
    const sides = (column: string): { left: string[]; right: string[] } => {
      const { columns: cols = [], fixedColumns: fixed } = live.current;
      const at = cols.indexOf(column);
      if (at < 0 || column in fixed) return { left: [], right: [] };
      const flex = (ids: string[]) => ids.filter((id) => !(id in fixed));
      // Nearest the edge first: that is the order they give width up in.
      return { left: flex(cols.slice(0, at + 1)).reverse(), right: flex(cols.slice(at + 1)) };
    };
    return {
      resizing: drag?.column ?? null,
      canResize: (column) => sides(column).right.length > 0,
      reset: () => live.current.onColumnWidthsChange?.({}),
      start: (column) => {
        const { left, right } = sides(column);
        const { columns: cols = [], columnWidths: stored = {}, fixedColumns: fixed, resolved: now, minColumnWidth: min } = live.current;
        if (right.length === 0) return null;
        // Bring every weight to today's pixels: the rendered widths for the
        // columns on screen, the same scale for the hidden ones, so they keep
        // their proportion for when they come back.
        const base: Record<string, number> = {};
        if (now) {
          for (const [id, w] of Object.entries(stored)) base[id] = w * now.scale;
          for (const id of cols) if (!(id in fixed)) base[id] = now.px[id];
        } else {
          const heads = wrapRef.current?.querySelectorAll<HTMLElement>("thead th[data-column-id]") ?? [];
          heads.forEach((th) => {
            const id = th.dataset.columnId;
            if (id && cols.includes(id) && !(id in fixed)) base[id] = th.getBoundingClientRect().width;
          });
        }
        if ([...left, ...right].some((id) => !(base[id] > 0))) return null;
        // The session keeps its own latest weights, so end() never depends
        // on a render having happened in between.
        let moved: Record<string, number> | null = null;
        return {
          move: (dx) => {
            // The edge moves by dx: the column next to it on the side it moves
            // away from grows, and the columns on the other side give the width
            // up, the nearest first, each down to its floor. The table keeps
            // its width, so the edge stays under the pointer until every
            // column on that side is at its floor.
            const grow = dx > 0 ? left[0] : right[0];
            const givers = dx > 0 ? right : left;
            const next = { ...base };
            let want = Math.abs(dx);
            for (const id of givers) {
              if (want <= 0) break;
              const take = Math.min(want, Math.max(0, base[id] - Math.min(min, base[id])));
              next[id] = base[id] - take;
              next[grow] += take;
              want -= take;
            }
            moved = next;
            setDrag({ column, weights: next });
          },
          end: () => {
            if (!moved) return;
            const out: Record<string, number> = {};
            for (const [id, w] of Object.entries(moved)) out[id] = round1(w);
            moved = null;
            setDrag(null);
            live.current.onColumnWidthsChange?.(out);
          },
        };
      },
    };
    // `live` carries the rest; the context only has to change when the set of
    // handles or the active drag does.
  }, [columns?.join("\n"), Object.keys(fixedColumns).join("\n"), !!onColumnWidthsChange, drag?.column]);

  return (
    <div ref={wrapRef} className={cn("relative w-full overflow-x-auto", containerClassName)}>
      <table
        className={cn(
          "w-full caption-bottom text-sm",
          // Fixed layout takes widths from the <colgroup> alone, so content
          // no longer pushes a column wider and has to be clipped instead.
          resolved &&
            "table-fixed [&_td]:overflow-hidden [&_td]:text-ellipsis [&_th]:overflow-hidden [&_th]:text-ellipsis",
          className
        )}
        style={resolved ? { ...style, minWidth: resolved.total } : style}
        {...props}
      >
        {resolved && columns && (
          <colgroup>
            {columns.map((id) => (
              <col key={id} style={{ width: resolved.px[id] }} />
            ))}
          </colgroup>
        )}
        <TableSizingContext.Provider value={sizing}>{children}</TableSizingContext.Provider>
      </table>
    </div>
  );
}

// The handle sits inside the header cell's right edge, on the column rule. A
// separator, so it is reachable by keyboard: the arrow keys move it.
function TableColumnResizer({ column, sizing }: { column: string; sizing: TableSizing }) {
  const session = React.useRef<ResizeSession | null>(null);
  const startX = React.useRef(0);
  const finish = () => {
    session.current?.end();
    session.current = null;
  };
  return (
    <span
      role="separator"
      aria-orientation="vertical"
      aria-label={tr("<trn-ui-resize-column>", "Resize column")}
      tabIndex={0}
      data-resizing={sizing.resizing === column ? "" : undefined}
      // Keeps the press from starting a text selection across the table.
      onMouseDown={(e) => e.preventDefault()}
      onPointerDown={(e) => {
        if (e.button !== 0) return;
        e.stopPropagation();
        const s = sizing.start(column);
        if (!s) return;
        session.current = s;
        startX.current = e.clientX;
        e.currentTarget.setPointerCapture(e.pointerId);
      }}
      onPointerMove={(e) => {
        const dx = e.clientX - startX.current;
        if (session.current && dx !== 0) session.current.move(dx);
      }}
      onPointerUp={finish}
      onPointerCancel={finish}
      // A header that sorts on click must not sort when its edge is dragged.
      onClick={(e) => e.stopPropagation()}
      onDoubleClick={(e) => {
        e.stopPropagation();
        sizing.reset();
      }}
      onKeyDown={(e) => {
        if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
        e.preventDefault();
        const s = sizing.start(column);
        if (!s) return;
        s.move(e.key === "ArrowLeft" ? -16 : 16);
        s.end();
      }}
      className="absolute inset-y-0 right-0 z-10 w-2 cursor-col-resize touch-none select-none outline-none after:absolute after:inset-y-1.5 after:right-0 after:w-0.5 after:rounded-full after:transition-colors hover:after:bg-muted-foreground/40 focus-visible:after:bg-ring data-[resizing]:after:bg-primary"
    />
  );
}

function TableHeader({ className, ...props }: React.HTMLAttributes<HTMLTableSectionElement>) {
  return <thead className={cn("[&_tr]:border-b [&_tr]:border-border", className)} {...props} />;
}

function TableBody({ className, ...props }: React.HTMLAttributes<HTMLTableSectionElement>) {
  return <tbody className={cn("[&_tr:last-child]:border-0", className)} {...props} />;
}

function TableFooter({ className, ...props }: React.HTMLAttributes<HTMLTableSectionElement>) {
  return (
    <tfoot
      className={cn("border-t border-border bg-muted/50 font-medium", className)}
      {...props}
    />
  );
}

// forwardRef so rows can be drag-reorder targets (dnd-kit needs the node), the
// same reason TableHead forwards its ref for column reordering.
const TableRow = React.forwardRef<HTMLTableRowElement, React.HTMLAttributes<HTMLTableRowElement>>(
  ({ className, ...props }, ref) => (
    <tr
      ref={ref}
      className={cn(
        "border-b border-border transition-colors hover:bg-muted/50 data-[state=selected]:bg-muted",
        className
      )}
      {...props}
    />
  )
);
TableRow.displayName = "TableRow";

// The header tint is a background *image* (a flat gradient) rather than a colour:
// it is translucent, and sticky header cells set an opaque bg-background
// underneath it, so rows scrolling under a stuck header never show through.
// --table-head is half the meta pill's --sunken strength.
// Column rules (the grid's vertical lines) are inset shadows on the cells, not
// borders: the table collapses borders, and collapsed borders belong to the table,
// so they would stay behind when a header cell sticks. The last column has none;
// the table's own border closes the grid. A body cell right before a pinned column
// (data-pinned) has none either: pinned body cells draw their own left border.
export interface TableHeadProps extends React.ThHTMLAttributes<HTMLTableCellElement> {
  /**
   * This header's column id, one of the table's `columns`. In a table with
   * `onColumnWidthsChange` it puts a resize handle on the cell's right edge.
   */
  column?: string;
}

const TableHead = React.forwardRef<HTMLTableCellElement, TableHeadProps>(
  ({ className, column, children, ...props }, ref) => {
    const sizing = React.useContext(TableSizingContext);
    const resizable = column != null && !!sizing?.canResize(column);
    return (
      <th
        ref={ref}
        data-column-id={column}
        className={cn(
          "h-10 px-3 text-left align-middle text-sm font-normal text-muted-foreground whitespace-nowrap [background-image:linear-gradient(var(--table-head),var(--table-head))] shadow-[inset_-1px_0_0_var(--border)] last:shadow-none",
          // The handle is positioned against the cell. A sticky header cell is
          // positioned already and its class wins the merge.
          resizable && "relative",
          className
        )}
        {...props}
      >
        {children}
        {resizable && sizing && <TableColumnResizer column={column} sizing={sizing} />}
      </th>
    );
  }
);
TableHead.displayName = "TableHead";

export interface TableCellProps extends React.TdHTMLAttributes<HTMLTableCellElement> {
  /**
   * The cell is the field. An editable cell has no padding, so an
   * `<Input variant="cell">` fills it, and it carries the states the input
   * does not draw, each the way a field of the theme looks: on hover the
   * field background with the field's border drawn inside the cell, and
   * while something inside it has focus or is open (a `SelectTrigger` or
   * `DatePicker` with `variant="cell"`) the field-focus background with a
   * 2px inset ring in `--cell-ring`. Nothing sits inside anything; the row
   * reads as one surface with the figures beside it.
   */
  editable?: boolean;
  /** A validation error on this cell: an inset destructive ring. */
  invalid?: boolean;
}

// The inset ring and the column rule are both box-shadow layers (Tailwind v4
// composes ring and shadow), so the ring draws over the rule at the right edge
// instead of replacing it. Hover and focus both use the ring layer, a 1px
// border colour on hover and the 2px cell ring on focus; the has-variants
// sort after hover, so a hovered focused cell shows the focus ring. The
// class strings are written out in full: Tailwind only generates what it
// finds literally in the source.
function TableCell({ className, editable, invalid, ...props }: TableCellProps) {
  return (
    <td
      className={cn(
        "px-3 py-2 align-middle shadow-[inset_-1px_0_0_var(--border)] last:shadow-none [&:has(+[data-pinned])]:shadow-none",
        editable && [
          "group p-0 transition-colors",
          "hover:bg-field hover:ring-1 hover:ring-inset hover:ring-input",
          "has-[:focus-visible]:bg-field-focus has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-inset has-[:focus-visible]:ring-cell-ring",
          "has-[[data-state=open]]:bg-field-focus has-[[data-state=open]]:ring-2 has-[[data-state=open]]:ring-inset has-[[data-state=open]]:ring-cell-ring",
        ],
        invalid && "ring-2 ring-inset ring-destructive",
        className
      )}
      {...props}
    />
  );
}

function TableCaption({ className, ...props }: React.HTMLAttributes<HTMLTableCaptionElement>) {
  return <caption className={cn("mt-4 text-sm text-muted-foreground", className)} {...props} />;
}

export {
  Table,
  TableHeader,
  TableBody,
  TableFooter,
  TableRow,
  TableHead,
  TableCell,
  TableCaption,
};
