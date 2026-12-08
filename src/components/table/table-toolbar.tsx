import * as React from "react";
import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  ChevronLeft,
  ChevronRight,
  GripVertical,
  ListFilter,
  RotateCcw,
  SlidersHorizontal,
  Star,
  X,
} from "lucide-react";
import { cn } from "../../lib/utils";
import { tr } from "../../lib/i18n";
import type { TableDefaultView } from "./use-table-query";
import { Button } from "../ui/button";
import { Checkbox } from "../ui/checkbox";
import { SearchInput } from "../ui/search-input";
import { usePageFocus } from "../../hooks/usePageFocus";
import { Popover, PopoverTrigger, PopoverContent } from "../ui/popover";
import { Separator } from "../ui/separator";

/* -------------------------------------------------------- TableSearch */

export interface TableSearchProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  /**
   * Debounce onChange by this many ms. Leave unset when the state owner already
   * debounces (e.g. useTableQuery.setSearch), so debouncing does not double up.
   */
  debounceMs?: number;
  /**
   * Take the cursor when the page opens, as the field a person types into first (see
   * usePageFocus). Off by default here; TablePage turns it on for its own search.
   */
  pageFocus?: boolean;
  className?: string;
}

/**
 * The quick-filter search input. Always toolbar-left (via TablePage.search), also
 * exported for standalone use. Clears via the trailing button.
 */
export function TableSearch({
  value,
  onChange,
  placeholder = tr("<trn-search>", "Search…"),
  debounceMs,
  pageFocus = false,
  className,
}: TableSearchProps) {
  const inputRef = usePageFocus<HTMLInputElement>(pageFocus);
  const [local, setLocal] = React.useState(value);
  const timer = React.useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  // Keep local in sync when the source value changes externally (e.g. Clear).
  React.useEffect(() => setLocal(value), [value]);
  React.useEffect(() => () => clearTimeout(timer.current), []);

  const emit = (next: string) => {
    setLocal(next);
    if (!debounceMs) {
      onChange(next);
      return;
    }
    clearTimeout(timer.current);
    timer.current = setTimeout(() => onChange(next), debounceMs);
  };

  return (
    <SearchInput
      ref={inputRef}
      value={local}
      onChange={(e) => emit(e.target.value)}
      onClear={() => emit("")}
      placeholder={placeholder}
      className={cn("w-full sm:w-64", className)}
    />
  );
}

/* ------------------------------------------------- TableColumnOptions */

export interface TableColumnOption {
  id: string;
  /** Display label in the menu. */
  label: string;
  /** If false, the column cannot be hidden (checkbox stays on and disabled). Default true. */
  hideable?: boolean;
}

export interface TableColumnOptionsProps {
  /** Columns the menu can toggle / reorder, in their current display order source. */
  columns: TableColumnOption[];
  /** Controlled visibility map; a missing id counts as visible. */
  visibility: Record<string, boolean>;
  onVisibilityChange: (next: Record<string, boolean>) => void;
  /** Controlled column order (ids). */
  order: string[];
  onOrderChange: (next: string[]) => void;
  /** Allow drag reordering. Default true. */
  enableReorder?: boolean;
  /** Render a compact icon-only trigger (for attaching to the table's top-right). */
  iconOnly?: boolean;
  /**
   * Extra view options shown above the column list, e.g. a density switch or a
   * board's "show empty lanes". Keeps a page to one options button rather than
   * growing a second one beside it.
   *
   * View options only: anything that changes which rows match is a filter and
   * belongs in the filter bar, where it stays visible.
   */
  viewOptions?: React.ReactNode;
  /** Heading above `viewOptions`. Default "View". */
  viewOptionsLabel?: React.ReactNode;
  /**
   * Shows "Reset to default" under the column list: back to the app's default
   * order, visibility and widths (useColumnLayout's `reset`).
   */
  onReset?: () => void;
  /** False greys the reset out, when the layout is the default already. Default true. */
  canReset?: boolean;
  className?: string;
}

function SortableColumnRow({
  option,
  visible,
  onToggle,
  enableReorder,
}: {
  option: TableColumnOption;
  visible: boolean;
  onToggle: (visible: boolean) => void;
  enableReorder: boolean;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: option.id, disabled: !enableReorder });
  const style: React.CSSProperties = {
    transform: CSS.Translate.toString(transform),
    transition,
    opacity: isDragging ? 0.6 : 1,
    zIndex: isDragging ? 1 : undefined,
  };
  const hideable = option.hideable !== false;
  return (
    <div
      ref={setNodeRef}
      style={style}
      className="flex items-center gap-2 rounded-md px-1.5 py-1.5 hover:bg-muted/60"
    >
      {enableReorder && (
        <span
          {...attributes}
          {...listeners}
          aria-label={tr("<trn-ui-drag-to-reorder-name>", "Drag to reorder {name}").replace("{name}", option.label)}
          className="cursor-grab touch-none text-muted-foreground/50 hover:text-muted-foreground active:cursor-grabbing [&_svg]:size-4"
        >
          <GripVertical />
        </span>
      )}
      <Checkbox
        id={`col-opt-${option.id}`}
        checked={visible}
        disabled={!hideable}
        onCheckedChange={(v) => onToggle(!!v)}
      />
      <label
        htmlFor={`col-opt-${option.id}`}
        className={cn("flex-1 cursor-pointer truncate text-sm", !hideable && "cursor-default")}
      >
        {option.label}
      </label>
    </div>
  );
}

/**
 * A menu to hide/show and drag-reorder columns. Fully controlled: pass the same
 * columnVisibility / columnOrder you give ServerDataTable. Always toolbar-right
 * (via TablePage.columnOptions).
 */
export function TableColumnOptions({
  columns,
  visibility,
  onVisibilityChange,
  order,
  onOrderChange,
  enableReorder = true,
  iconOnly = false,
  viewOptions,
  viewOptionsLabel = tr("<trn-ui-view-options>", "View"),
  onReset,
  canReset = true,
  className,
}: TableColumnOptionsProps) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  // Resolve the display order: honor `order`, then append any columns it omits.
  const byId = new Map(columns.map((c) => [c.id, c]));
  const ordered: TableColumnOption[] = [];
  for (const id of order) {
    const opt = byId.get(id);
    if (opt) {
      ordered.push(opt);
      byId.delete(id);
    }
  }
  for (const c of columns) if (byId.has(c.id)) ordered.push(c);
  const orderedIds = ordered.map((c) => c.id);

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const from = orderedIds.indexOf(active.id as string);
    const to = orderedIds.indexOf(over.id as string);
    if (from < 0 || to < 0) return;
    onOrderChange(arrayMove(orderedIds, from, to));
  }

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant="secondary"
          size={iconOnly ? "icon" : "sm"}
          aria-label={tr("<trn-columns>", "Columns")}
          title={tr("<trn-columns>", "Columns")}
          className={className}
        >
          <SlidersHorizontal />
          {!iconOnly && tr("<trn-columns>", "Columns")}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-60 p-2">
        {viewOptions != null && (
          <>
            <p className="px-1.5 py-1 text-xs font-medium text-muted-foreground">
              {viewOptionsLabel}
            </p>
            <div className="flex flex-col gap-1 px-1.5 pb-2">{viewOptions}</div>
            <Separator className="mb-2" />
          </>
        )}
        <p className="px-1.5 py-1 text-xs font-medium text-muted-foreground">{tr("<trn-columns>", "Columns")}</p>
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
          <SortableContext items={orderedIds} strategy={verticalListSortingStrategy}>
            <div className="flex flex-col">
              {ordered.map((option) => (
                <SortableColumnRow
                  key={option.id}
                  option={option}
                  visible={visibility[option.id] !== false}
                  onToggle={(v) => onVisibilityChange({ ...visibility, [option.id]: v })}
                  enableReorder={enableReorder}
                />
              ))}
            </div>
          </SortableContext>
        </DndContext>
        {onReset && (
          <>
            <Separator className="my-2" />
            <Button
              variant="ghost"
              size="sm"
              className="w-full justify-start"
              disabled={!canReset}
              onClick={onReset}
            >
              <RotateCcw />
              {tr("<trn-layout-reset>", "Reset to default")}
            </Button>
          </>
        )}
      </PopoverContent>
    </Popover>
  );
}

/* ---------------------------------------------------- TablePagination */

export interface TablePaginationProps {
  pageIndex: number;
  pageCount: number;
  rowCount?: number;
  onPageChange: (index: number) => void;
  className?: string;
}

/** The table footer: "Page X of Y", "N total", and Prev/Next. */
export function TablePagination({
  pageIndex,
  pageCount,
  rowCount,
  onPageChange,
  className,
}: TablePaginationProps) {
  const totalPages = pageCount > 0 ? pageCount : 1;
  const canPrev = pageIndex > 0;
  const canNext = pageCount < 0 ? true : pageIndex < pageCount - 1;

  return (
    <div
      className={cn(
        "flex items-center justify-between gap-4 text-sm text-muted-foreground",
        className
      )}
    >
      <span>
        {tr("<trn-ui-page-of-total>", "Page {page} of {total}")
          .replace("{page}", String(pageIndex + 1))
          .replace("{total}", String(totalPages))}
        {rowCount != null && (
          <>
            {" · "}
            {tr("<trn-ui-n-total>", "{n} total").replace("{n}", String(rowCount))}
          </>
        )}
      </span>
      <div className="flex gap-2">
        <Button
          variant="secondary"
          size="sm"
          onClick={() => onPageChange(pageIndex - 1)}
          disabled={!canPrev}
        >
          <ChevronLeft />
          {tr("<trn-previous>", "Previous")}
        </Button>
        <Button
          variant="secondary"
          size="sm"
          onClick={() => onPageChange(pageIndex + 1)}
          disabled={!canNext}
        >
          {tr("<trn-next>", "Next")}
          <ChevronRight />
        </Button>
      </div>
    </div>
  );
}

/* ------------------------------------------------------ TableFilterBar */

export interface TableFilterBarProps {
  children: React.ReactNode;
  /** Whether any filter is currently active (drives the auto Clear button). */
  active?: boolean;
  /** Called when the Clear button is pressed. Shown only when `active`. */
  onClear?: () => void;
  /**
   * Pass `useTableQuery`'s `defaultView` to get the star button that makes the
   * current filters this list's default. Pair it with a TableFilterNotice so an
   * applied default is visible rather than silent.
   */
  defaultView?: TableDefaultView;
  className?: string;
}

/**
 * Wraps filter controls with uniform spacing and shows a primary "Clear" button
 * automatically whenever any filter is active.
 */
export function TableFilterBar({
  children,
  active,
  onClear,
  defaultView,
  className,
}: TableFilterBarProps) {
  // The star appears once there is something to save, and stays while a view is
  // saved so it can always be taken back. Clear also forgets the saved view, so
  // the star simply disappears with it.
  const showStar = !!defaultView?.enabled && (!!active || defaultView.saved);
  const isDefault = !!defaultView?.isCurrent;

  return (
    <div className={cn("flex flex-wrap items-end gap-3", className)}>
      {children}
      {showStar && (
        <Button
          variant="secondary"
          size="md"
          aria-pressed={isDefault}
          onClick={() => (isDefault ? defaultView!.clear() : defaultView!.save())}
          title={
            isDefault
              ? tr("<trn-ui-default-view-on-hint>", "This list opens with these filters. Click to stop.")
              : tr("<trn-ui-default-view-off-hint>", "Open this list with these filters from now on")
          }
          className={cn(isDefault && "border-primary/40 bg-primary/10 text-primary hover:bg-primary/15")}
        >
          <Star className={cn(isDefault && "fill-current")} />
          {isDefault ? tr("<trn-ui-default-view>", "Default view") : tr("<trn-ui-make-default>", "Make default")}
        </Button>
      )}
      {active && onClear && (
        // md matches the h-9 filter controls, so the items-end row stays flush.
        <Button variant="primary" size="md" onClick={onClear}>
          <X />
          {tr("<trn-clear>", "Clear")}
        </Button>
      )}
    </div>
  );
}

/* --------------------------------------------------- TableFilterNotice */

export interface TableFilterNoticeProps {
  /** Whether any filter or search is active right now. */
  active?: boolean;
  /** `useTableQuery`'s `defaultView`; names the strip when a default is applied. */
  defaultView?: TableDefaultView;
  /** Rows matching the current filters — the server's total, not the page length. */
  matched?: number;
  /** Rows with no filter applied. Supply it to get the "N hidden" count. */
  total?: number;
  /** Plural noun for the counts, e.g. "invoices". Default "rows". */
  unit?: string;
  className?: string;
}

/**
 * The one line that says a filter is on, and what it is costing you: how many
 * rows match and how many the filter is holding back. Sits between the filter
 * row and the table (TablePage.notice).
 *
 * It exists because a filter that survives a page load — a saved default view,
 * or one restored from a link — is otherwise indistinguishable from an empty
 * list, and a missing row is a bookkeeping error, not a UI annoyance.
 */
export function TableFilterNotice({
  active,
  defaultView,
  matched,
  total,
  unit = tr("<trn-ui-rows-unit>", "rows"),
  className,
}: TableFilterNoticeProps) {
  if (!active) return null;

  const onDefault = !!defaultView?.isCurrent;
  const headline = defaultView?.restored
    ? tr("<trn-ui-opened-with-default-view>", "Opened with your default view")
    : onDefault
      ? tr("<trn-ui-saved-as-default-view>", "Saved as your default view")
      : tr("<trn-ui-filters-are-on>", "Filters are on");

  const hidden = total != null && matched != null ? total - matched : null;

  return (
    <div
      className={cn(
        "flex flex-wrap items-center gap-x-2 gap-y-1 rounded-md border px-3 py-2 text-sm",
        // A filter is a state, not a fault: the tone stays neutral, and a saved
        // default reads as something the user chose rather than a warning.
        onDefault
          ? "border-primary/30 bg-primary/5 text-foreground"
          : "border-border bg-muted/50 text-foreground",
        className
      )}
    >
      {onDefault ? (
        <Star className="size-4 shrink-0 fill-current text-primary" />
      ) : (
        <ListFilter className="size-4 shrink-0 text-muted-foreground" />
      )}
      <span className="font-medium">{headline}</span>
      {matched != null && (
        <span className="text-muted-foreground">
          {total != null ? (
            <>
              ·{" "}
              {tr("<trn-ui-showing-matched-of-total>", "Showing {matched} of {total} {unit}")
                .replace("{matched}", String(matched))
                .replace("{total}", String(total))
                .replace("{unit}", unit)}
            </>
          ) : (
            <>
              ·{" "}
              {tr("<trn-ui-n-unit-match>", "{n} {unit} match")
                .replace("{n}", String(matched))
                .replace("{unit}", unit)}
            </>
          )}
        </span>
      )}
      {hidden != null && hidden > 0 && (
        <span className="font-medium tabular-nums">
          ·{" "}
          {tr("<trn-ui-n-hidden-by-filters>", "{n} hidden by filters").replace("{n}", String(hidden))}
        </span>
      )}
    </div>
  );
}
