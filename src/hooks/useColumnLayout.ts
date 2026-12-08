import * as React from "react";

/*
 * Per-browser memory of a table's column layout: which columns are shown, in
 * what order, and how wide the person dragged them.
 *
 * Filters live in the saved default view (the star in useTableQuery), because a
 * filter hides rows and has to be opted into. A column layout hides no rows, so
 * it is stored on every change instead: a display preference like the sidebar
 * width, and having to redo it on every visit is the whole complaint.
 *
 * localStorage, not a cookie: the layouts of every table would not fit one
 * cookie, and a cookie travels with every request. It is per browser and per
 * origin, and each TRF app has its own origin (purchase.trf.is), so an app
 * sees only its own tables' layouts. That is enough: a table lives in one app.
 *
 * Stored as the hidden ids rather than a full visibility map, so a column the
 * table gains later still appears for people who already have a layout stored.
 * The storage key and shape match frontpurchase's earlier lib/tableColumns, so
 * layouts stored by it carry over.
 */

const STORAGE_PREFIX = "trf.table-columns.";

export interface ColumnLayoutDefaults {
  /** Every column id the table has today, in the default order. */
  order: string[];
  /** Ids that start hidden. */
  hidden?: string[];
}

export interface ColumnLayoutState {
  /** Column ids in display order. */
  order: string[];
  /** Visibility map; a missing id counts as visible (TableColumnOptions' convention). */
  visibility: Record<string, boolean>;
  /** Dragged widths by column id, as `Table` takes them. Empty means automatic widths. */
  widths: Record<string, number>;
}

export interface ColumnLayout extends ColumnLayoutState {
  setOrder: (order: string[]) => void;
  setVisibility: (visibility: Record<string, boolean>) => void;
  setWidths: (widths: Record<string, number>) => void;
  /** The layout differs from the defaults, so there is something to reset. */
  customized: boolean;
  /** Back to the defaults; forgets the stored layout. */
  reset: () => void;
}

interface StoredLayout {
  hidden: string[];
  order: string[];
  widths?: Record<string, number>;
}

function defaultState(defaults: ColumnLayoutDefaults): ColumnLayoutState {
  const visibility: Record<string, boolean> = {};
  for (const id of defaults.hidden ?? []) visibility[id] = false;
  return { order: defaults.order, visibility, widths: {} };
}

// localStorage can throw (private mode, disabled storage, quota). A remembered
// layout is a convenience, so every failure degrades to the defaults rather
// than taking the table down with it.
function read(key: string): StoredLayout | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_PREFIX + key);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return null;
    const { hidden, order, widths } = parsed as Partial<StoredLayout>;
    const strings = (v: unknown): string[] =>
      Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : [];
    const numbers: Record<string, number> = {};
    if (widths && typeof widths === "object" && !Array.isArray(widths)) {
      for (const [id, w] of Object.entries(widths)) {
        if (typeof w === "number" && Number.isFinite(w) && w > 0) numbers[id] = w;
      }
    }
    return { hidden: strings(hidden), order: strings(order), widths: numbers };
  } catch {
    return null;
  }
}

/**
 * The stored layout for `key`, reconciled against the columns the table has
 * today: ids it no longer has are dropped, ids it gained are appended and take
 * their default visibility. Returns the defaults when nothing is stored.
 */
export function loadColumnLayout(key: string, defaults: ColumnLayoutDefaults): ColumnLayoutState {
  const stored = read(key);
  if (!stored) return defaultState(defaults);
  const known = defaults.order;
  const order = [
    ...stored.order.filter((id) => known.includes(id)),
    ...known.filter((id) => !stored.order.includes(id)),
  ];
  const visibility: Record<string, boolean> = {};
  for (const id of stored.hidden) {
    if (known.includes(id)) visibility[id] = false;
  }
  for (const id of defaults.hidden ?? []) {
    if (!stored.order.includes(id)) visibility[id] = false;
  }
  const widths: Record<string, number> = {};
  for (const [id, w] of Object.entries(stored.widths ?? {})) {
    if (known.includes(id)) widths[id] = w;
  }
  return { order, visibility, widths };
}

export function saveColumnLayout(key: string, layout: ColumnLayoutState): void {
  if (typeof window === "undefined") return;
  const stored: StoredLayout = {
    hidden: Object.entries(layout.visibility)
      .filter(([, shown]) => !shown)
      .map(([id]) => id),
    order: layout.order,
  };
  if (Object.keys(layout.widths).length > 0) stored.widths = layout.widths;
  try {
    window.localStorage.setItem(STORAGE_PREFIX + key, JSON.stringify(stored));
  } catch {
    /* storage unavailable: the layout simply does not persist */
  }
}

export function clearColumnLayout(key: string): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(STORAGE_PREFIX + key);
  } catch {
    /* as above */
  }
}

function sameIds(a: string[], b: string[]): boolean {
  return a.length === b.length && a.every((id, i) => id === b[i]);
}

function isDefault(state: ColumnLayoutState, defaults: ColumnLayoutDefaults): boolean {
  if (Object.keys(state.widths).length > 0) return false;
  if (!sameIds(state.order, defaults.order)) return false;
  const hidden = defaults.hidden ?? [];
  return defaults.order.every((id) => (state.visibility[id] === false) === hidden.includes(id));
}

/**
 * Column order, visibility and widths for one table, remembered in this
 * browser under `key` (give each table its own, e.g. "purchase-invoice-rows").
 * Hand `order` / `visibility` and their setters to `TableColumnOptions`, and
 * `widths` / `setWidths` to `Table`.
 *
 * Nothing is written until the person changes something, so someone who never
 * touches the layout keeps following the app's defaults as they evolve.
 */
export function useColumnLayout(key: string, defaults: ColumnLayoutDefaults): ColumnLayout {
  // The defaults are usually written inline; keep the latest without making
  // them a dependency. A different set of columns (or key) loads afresh.
  const defaultsRef = React.useRef(defaults);
  defaultsRef.current = defaults;
  const signature = `${key}\n${defaults.order.join("\n")}`;

  const [loaded, setLoaded] = React.useState(() => ({
    signature,
    state: loadColumnLayout(key, defaults),
  }));
  let state = loaded.state;
  if (loaded.signature !== signature) {
    state = loadColumnLayout(key, defaults);
    setLoaded({ signature, state });
  }

  // The setters hand over plain values, so a hide and a reorder in the same
  // tick would overwrite each other without this.
  const latest = React.useRef(state);
  latest.current = state;

  const commit = React.useCallback(
    (next: ColumnLayoutState) => {
      latest.current = next;
      setLoaded({ signature, state: next });
      saveColumnLayout(key, next);
    },
    [key, signature]
  );

  const setOrder = React.useCallback(
    (order: string[]) => commit({ ...latest.current, order }),
    [commit]
  );
  const setVisibility = React.useCallback(
    (visibility: Record<string, boolean>) => commit({ ...latest.current, visibility }),
    [commit]
  );
  const setWidths = React.useCallback(
    (widths: Record<string, number>) => commit({ ...latest.current, widths }),
    [commit]
  );
  const reset = React.useCallback(() => {
    const next = defaultState(defaultsRef.current);
    latest.current = next;
    setLoaded({ signature, state: next });
    clearColumnLayout(key);
  }, [key, signature]);

  return {
    ...state,
    setOrder,
    setVisibility,
    setWidths,
    customized: !isDefault(state, defaults),
    reset,
  };
}
