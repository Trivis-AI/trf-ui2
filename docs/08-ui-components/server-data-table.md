# ServerDataTable, TablePage & cell renderers

> **Status: draft** · source: `src/components/table/`
> `import { ServerDataTable, TablePage, useTableQuery, ... } from "@trf/ui2"`

Server-backed table infrastructure for large, server-driven list pages (thousands of
rows) with server-side filter/sort/pagination and a flicker-free loading model. This
is a **sibling** to the client-only `DataTable`, not a replacement: keep `DataTable`
for small in-memory sets, reach for `ServerDataTable` when the server owns paging,
sorting, and filtering. Full design rationale: `docs/PLAN-server-data-table.md`.

ui2 stays data-layer agnostic: nothing here depends on react-query or a router. The
app wires `useTableQuery` to its fetcher (react-query in the apps) and, optionally, a
router URL adapter.

## The pieces

| Symbol | Kind | Role |
|---|---|---|
| `ServerDataTable<TData>` | component | Fully controlled, server-driven table. Holds no data state; pagination, sorting, and filtering are driven by props. |
| `TablePage` | component | Full-width page organism with fixed regions: header, toolbar, filter bar, bulk actions, table, pagination footer. |
| `useTableQuery` | hook | Owns page/sort/filter/search state, debounces search, optionally syncs to the URL. Produces a `queryKey` + `params` for the fetcher. Does not fetch. |
| `createHistoryUrlState` | factory | Default zero-dependency URL adapter (History API). Apps can pass a react-router adapter instead. |
| `TableSearch` | component | Debounced quick-filter input. Toolbar-left. `pageFocus` gives it the cursor when the page opens (on by default through `TablePage.search`). |
| `TableColumnOptions<TData>` | component | Menu to hide/show and reorder columns. Toolbar-right. `onReset` adds "Reset to default". Keep its state in `useColumnLayout` (see [table.md](./table.md)) so the layout is remembered per browser. |
| `TablePagination` | component | The footer: "Page X of Y", "N total", Prev/Next. |
| `TableFilterBar` | component | Wraps filter controls with uniform spacing and an auto "Clear" button. Pass `defaultView` for the star that saves the current filters. |
| `TableFilterNotice` | component | The strip that says a filter is on, how many rows match, and how many are hidden. Goes in `TablePage.notice`. |
| `TableProgress` | component | The thin header progress line for background refetches. |
| `TableView` | component | Shared presentational core (internal; `DataTable` and `ServerDataTable` both render through it). |
| `CardView` | component | The gallery half of the core: the same rows and `ColumnDef`s drawn as a card grid. Reached through `view="cards"`, not directly. |
| `TableViewToggle` | component | List / gallery switch for `TablePage.viewToggle`. |
| `EditableDataTable<TData>` | component | Client-side table with a live editor in every editable cell. See [Inline editing](#inline-editing). |
| `InlineEditCell` | component | The quiet inline-edit cell `ServerDataTable` swaps in for editable columns. |
| `CellEditor` | type | Per-column editor descriptor, read from `ColumnMeta.editor`. |
| cell renderers | components | Standard cell content: see [Cell renderers](#cell-renderers). |

## Quick start

```tsx
import {
  ServerDataTable, TablePage, TableFilterBar, useTableQuery,
  StatusCell, MoneyCell, DateCell, type ColumnDef,
} from "@trf/ui2";

function InvoiceList() {
  // Owns page / sort / filter / debounced-search state + URL sync.
  const q = useTableQuery({ defaultPageSize: 50, filterKeys: ["status"] });

  // Feed queryKey + params to your data layer (react-query in the apps).
  const { data, isLoading, isFetching } = useQuery({
    queryKey: ["invoices", q.queryKey],
    queryFn: () => fetchInvoices(q.params),
    placeholderData: keepPreviousData,
  });

  const columns: ColumnDef<Invoice>[] = [
    { id: "date", header: "Date", cell: ({ row }) => <DateCell value={row.original.date} /> },
    { id: "status", header: "Status",
      cell: ({ row }) => <StatusCell tone={row.original.tone} label={row.original.status} /> },
    { id: "total", header: "Total", enableSorting: true,
      cell: ({ row }) => <MoneyCell value={row.original.total} /> },
  ];

  return (
    <TablePage
      title="Invoices"
      primaryAction={<Button>New invoice</Button>}
      search={{ value: q.searchInput, onChange: q.setSearch }}
      filters={
        <TableFilterBar active={Object.keys(q.filters).length > 0} onClear={q.clearFilters}>
          {/* Select / DatePicker controls bound to q.setFilter */}
        </TableFilterBar>
      }
      pagination={{
        pageIndex: q.pageIndex,
        pageCount: data?.pageCount ?? -1,
        rowCount: data?.rowCount,
        onPageChange: q.setPageIndex,
      }}
    >
      <ServerDataTable
        columns={columns}
        data={data?.rows ?? []}
        pageIndex={q.pageIndex}
        pageSize={q.pageSize}
        pageCount={data?.pageCount ?? -1}
        rowCount={data?.rowCount}
        onPaginationChange={({ pageIndex }) => q.setPageIndex(pageIndex)}
        sorting={q.sorting}
        onSortingChange={q.setSorting}
        loading={isLoading}
        fetching={isFetching && !isLoading}
        onRowClick={(row) => navigate(`/invoices/${row.id}`)}
      />
    </TablePage>
  );
}
```

## Loading model (no flicker)

- **Cold load, no rows yet** (`loading`): skeleton rows, table-shaped, not a spinner.
- **Refetch with rows on screen** (`fetching`): rows stay exactly as they are and a
  thin progress line appears pinned under the header. Rows are never cleared.

Wire `loading` to react-query `isLoading` and `fetching` to `isFetching && !isLoading`,
with `keepPreviousData` (`placeholderData`) so page/sort/filter changes never blank the
table.

## `ServerDataTable` props (selected)

| Prop | Default | Notes |
|---|---|---|
| `columns` / `data` | required | `ColumnDef` re-exported from `@trf/ui2`. `data` is the **current page** of rows. |
| `pageIndex` / `pageSize` / `pageCount` | required | Controlled, server-side. `pageCount` is `-1` when unknown. |
| `rowCount` | optional | Total rows, for the "N total" footer. |
| `onPaginationChange` | required | `(next: { pageIndex, pageSize }) => void`. |
| `sorting` / `onSortingChange` | optional | Controlled, server-side. Per-column via `ColumnDef.enableSorting`; omit `onSortingChange` to disable sorting entirely. |
| `columnVisibility` / `columnOrder` (+ handlers) | uncontrolled | Client-side view state. Pass both value + handler to control/persist (e.g. localStorage). |
| `enableRowSelection` / `enableSelectAll` | `false` / `true` | Per-row checkbox column and header select-all. |
| `renderSubRow` | optional | Expandable detail sub-row. Toggle via `row.toggleExpanded()` from a cell. |
| `loading` / `fetching` | `false` | The two-state loading model above. |
| `onRowClick` | optional | Whole-row click opens the item. No per-row "Open" button (guardrail). |
| `rowClassName` | optional | e.g. archived rows `opacity-60`. |
| `stickyHeader` | `true` | `"page"` on a list page: the page scrolls and the header sticks under the shell bar (doc 17 §4). |
| `activeFilters` | none | `{ [columnId]: { label, onClear?, clearHint? } }`. Marks a filtered column's header with a filter icon; the tooltip shows `label`, and with `onClear` the icon clears that filter. Build it from `useTableQuery`'s `filters` with your own option labels. |
| `virtualize` | `false` | Reserved; auto-on above a threshold once virtualization lands. |
| `mode` | `"pagination"` | `"infinite"` is reserved for a later add. |

### Selection bar (bulk actions)

While rows are selected, `bulkActions` renders in a floating bar at the bottom centre of
the table. It sticks to the bottom of the viewport while the table continues below, and
rests in a band under the last row at the end, so no row stays hidden behind it. It slides
up on selection and down when the selection clears (its X, Esc, or the page clearing it
after an action). Esc is ignored while a dialog, menu or text field has focus.

```tsx
<ServerDataTable
  enableRowSelection enableSelectAll getRowId={(r) => r.id}
  selectedRowIds={selected} onSelectedRowIdsChange={setSelected}
  bulkCountLabel={(n) => `${n} ${t.translate('<trn-selected>', 'selected')}`}
  bulkClearLabel={t.translate('<trn-clear-selection>', 'Clear selection')}
  bulkActions={<>
    <SelectionBarGroup>
      <SelectionBarAction label="Download" icon={<Download />} onClick={download} />
    </SelectionBarGroup>
    <SelectionBarGroup>
      <SelectionBarAction label="Confirm" icon={<Check />} variant="success" onClick={confirm} />
      <SelectionBarAction label="Delete" icon={<Trash2 />} iconOnly variant="destructive" onClick={remove} />
    </SelectionBarGroup>
  </>}
  bulkInfo={<SelectionBarFacts items={[
    { label: 'Net', value: net }, { label: 'VAT', value: vat }, { label: 'Total', value: total, strong: true },
  ]} />}
/>
```

- Without `bulkInfo` the bar is one row: the count, the groups (split by a thin rule), X.
- With `bulkInfo` a full-width muted box holds the count and the facts (right-aligned), and
  the buttons follow on their own row, without dividers.
- Do not add your own "N selected" text or a Cancel button: the bar has both.
- Every action shows a tooltip (its label, or `tooltip`). `iconOnly` moves the label there.
  Variants: `secondary` (default), `primary`, `success` (confirm-like), `destructive`
  (delete-like). `loading` swaps the icon for a spinner.

### Filter marks in column headers

A filter that narrows one column is marked in that column's header, so the header
still says what the list is narrowed to after the filter bar has scrolled away:

```tsx
const activeFilters = {
  ...(q.filters.status && {
    status: {
      label: `${t.translate('<trn-status>', 'Status')}: ${statusLabel(q.filters.status)}`,
      onClear: () => q.setFilter('status', ''),
      clearHint: t.translate('<trn-click-to-clear>', 'Click to clear'),
    },
  }),
}
<ServerDataTable activeFilters={activeFilters} … />
```

Filters with no column of their own (search, "include archived") stay in the filter
bar only. `DataTable` takes the same prop.

## `useTableQuery`

```ts
const q = useTableQuery({
  defaultSort,          // SortingState
  defaultPageSize,      // default 50
  searchDebounceMs,     // default 300
  syncToUrl,            // default true (History API)
  filterKeys,           // filter params to track/serialize
  defaultViewKey,       // opt in to the saved default view (localStorage key)
  urlState,             // optional custom adapter (e.g. react-router)
});
```

Returns `{ pageIndex, pageSize, sorting, search, searchInput, filters, ...setters, defaultView, queryKey, params }`.
All setters reset `pageIndex` to 0 except `setPageIndex`. `search` is debounced (feed it
to the fetcher); `searchInput` is immediate (bind it to the input). `params` is the flat
map for the fetcher (`page`, `limit`, `sort`, `dir`, `search`, `...filters`).

### Saved default view

A list is a habit: most people open it the same way every day, and a filter that has to
be re-applied every visit gets skipped. `defaultViewKey` lets the user star one
filter/search/sort combination as how this list opens.

```tsx
const q = useTableQuery({ filterKeys: ["status"], defaultViewKey: "purchase-invoices" });

<TablePage
  filters={<TableFilterBar active={hasFilters} onClear={q.clearFilters} defaultView={q.defaultView}>…</TableFilterBar>}
  notice={
    <TableFilterNotice
      active={hasFilters}
      defaultView={q.defaultView}
      matched={result?.total}   // rows matching now (server total)
      total={unfilteredTotal}   // rows with no filter — enables "N hidden"
      unit="invoices"
    />
  }
>
```

Rules the hook enforces:

- **A link beats a default.** The saved view is applied only when the URL carries no
  table state, so a URL someone sent you always shows the rows they meant.
- **Page number is never saved** — only filters, search and sort.
- **Storage is per browser user** (`localStorage`, key `trf.table-view.<defaultViewKey>`),
  not per organisation, and every storage failure degrades to "no saved view".
- **Saving the empty view forgets the default**, which is what a user pressing the star
  on a cleared list means.

`q.defaultView` is `{ enabled, saved, isCurrent, restored, save(), clear() }`. `restored`
is true only when this load actually started from the saved view — that is what
`TableFilterNotice` turns into "Opened with your default view".

**Never let a filter be invisible.** A saved or restored filter that the reader cannot
see is indistinguishable from missing data, so a list that opts into `defaultViewKey`
must also render the notice.

### URL sync adapter

`syncToUrl` defaults on, through a pluggable `UrlStateAdapter` (`get` / `set` /
`subscribe`). ui2 ships `createHistoryUrlState` (zero-dep, History API). Router apps
pass a ~5-line adapter wrapping `useSearchParams` so URL sync stays router-integrated.

## Guardrails (fixed regions, `TablePage`)

Flexible in **what** goes in each region; opinionated about **where** it goes and what
it is called. `TablePage` uses structured props, not one free-form slot:

- **Row navigation is whole-row click** (`onRowClick`), never an "Open" button.
- **Quick-filter search**: always toolbar-left (`search`). It takes the cursor when the page opens
  (`search.pageFocus`, default true; see 17-app-layout-conventions.md section 9).
- **Column options**: always toolbar-right (`columnOptions`, a `TableColumnOptions`).
- **Primary action** (the CTA, e.g. "New invoice"): rightmost in the header
  (`primaryAction`); utilities sit left of it (`secondaryActions`).
- **Filters**: the filter bar between toolbar and table, with an auto ghost `Clear`.
- **Notice**: full-width strip between the filter row and the table (`notice`), for
  filter state that must stay visible — never for errors or empty states.
- **Bulk actions**: a floating `SelectionBar` at the bottom centre of the table while rows
  are selected (`bulkActions`, optional `bulkInfo`). See "Selection bar" below.
- **Pagination**: always the footer, one consistent format.

Copy conventions baked in as defaults: primary create button `New <Noun>`, search
placeholder `Search...`, filter labels sentence-case nouns, reset labeled `Clear`,
footer `Page X of Y` + `N total`, status column always `StatusBadge`.

## Cell renderers

Standard cell content so the same type looks identical on every page. Each is a small
helper used inside `ColumnDef.cell`, composing existing ui2 primitives.

| Cell | Use |
|---|---|
| `StatusCell` | `StatusBadge` pill, optional inline sub-text. Status column always uses this. |
| `InvoiceStatusCell` | Canonical invoice lifecycle pill (sales and purchase). Maps `{ status, paymentStatus, dueDate, creditStatus, creditedAmount, isCreditNote }` to Draft / Cancelled / Credit note / Credited / Paid / Partial / Unpaid / Overdue via `deriveInvoiceStatus`. Document, payment and credit are three independent backend fields; the pill shows the one that matters and puts the rare extra fact on a second line ("Refund due" on a credit note still owed back, "Credited 40.00" on a partly credited invoice). Pass `isCreditNote` from `correction_type === "reversal"`, never from a negative amount. Use for every invoice status, never re-derive the tone per page. |
| `MoneyCell` | Right-aligned, `tabular-nums`, mono; passes raw backend strings through. `signed` variant colors +/-. |
| `MonoCell` | Codes / SKU / IBAN / numbers, with empty fallback. |
| `DateCell` | Date / datetime / date-range, one canonical format. Never format dates per page. |
| `TextCell` | Truncation + max-width + title tooltip, optional secondary sub-line. |
| `BooleanCell` | Yes/No badge or checkmark. |
| `MeterCell` | Progress/meter bar (e.g. "Matched 12 / 40"). |
| `IconCell` | Lucide icon standing in for text to save width. Icon-only **requires** a tooltip / aria-label. |
| `BadgeListCell` | One or more `Badge`s, including mono badges. |
| `LinkCell` | An inline link cell. |
| `ActionsCell` | Per-row action buttons, right-aligned. Open verb vocabulary via passed-in actions. |
| `AvatarCell` | People/contacts avatar. |
| `ThumbnailCell` | Fixed-size rounded image with placeholder fallback + lazy loading. |
| `CellHoverCard` | The reserved hover-card seam: wrap a cell's content to reveal extra detail on hover without changing the column contract. |

Guardrail: reach for a standard cell before hand-rolling markup. Custom cells are
allowed (`ColumnDef.cell` takes arbitrary React) but reviewed against these.

## Gallery (card) view

Set `view="cards"` on `DataTable` or `ServerDataTable` and the same rows render as a card
grid instead of a table. Nothing else changes: paging, sorting, filtering, search and
selection stay exactly where they were, so switching views never changes *what* is on
screen, only how it is drawn.

Cards are a projection of the columns you already defined. Each column says which slot it
feeds via `meta.card`:

| Slot | Card position | Typical column |
|---|---|---|
| `media` | Full-bleed top of the card | thumbnail / preview |
| `title` | First line, medium weight | the identifying name |
| `meta` | Label/value lines under the title | supplier, total, date |
| `status` | Row of pills below the meta | status pills |
| `actions` | Footer, right-aligned, above a divider | row actions |
| `none` | Not on the card at all | detail that only earns its space in a dense row |

```tsx
const [view, setView] = useState<TableViewMode>("list");

<TablePage
  viewToggle={<TableViewToggle value={view} onChange={setView} />}
  /* search / filters / pagination unchanged */
>
  <ServerDataTable columns={columns} data={rows} view={view} /* … */ />
</TablePage>
```

Notes:

- **Annotation is optional.** With no `meta.card` anywhere, the first column becomes the
  title and the rest become meta lines, so a gallery is usable before anyone annotates.
- **A `meta` line's label is the column `header`**, and only when that header is a plain
  string. A header rendered as a node has no text to borrow, so the value renders full-width.
- **Selection works in both views.** The selection bar floats over the table in list view
  and over the grid in card view.
- **`minCardWidth`** (default `16rem`) is the reflow threshold; the grid is
  `auto-fill, minmax(minCardWidth, 1fr)`, so column count follows the container.
- **Media wants a `width: "min"` column** so the same cell stays a thumbnail in list view.

## Inline editing

A column opts in through its meta, not through a separate columns array:

```tsx
{
  accessorKey: "rate",
  header: "Rate",
  meta: {
    align: "right",
    editor: { type: "number", min: 0, step: 0.01 },
  },
}
```

`CellEditor` is one of:

- `{ type: "text", placeholder? }`
- `{ type: "number", min?, max?, step?, placeholder? }`
- `{ type: "select", options: { value, label }[], placeholder? }`
- `{ type: "switch" }`

Text and number commit on blur or Enter and revert on Escape; select and switch commit
immediately. (`meta.editable: true` is the legacy spelling for a plain text editor.)

There are **two presentations**, and the difference is deliberate:

| | `EditableDataTable` | `ServerDataTable` + `InlineEditCell` |
|---|---|---|
| Cell at rest | A live control in every editable cell | The column's normal rendered content |
| Affordance | Always visible | Appears on hover / keyboard focus, opens on click |
| Fits | A short config grid where editing **is** the point | A list view that is read most of the time |

A screenful of always-open selects turns into visual noise that competes with the data, so a list
view stays quiet. The affordance is visible *before* the click, never only after it: a cell that
looks static but reacts to clicks is worse than either extreme.

`InlineEditCell` renders the column's own `cell` output for its display state, so an editable
column never diverges from the read-only version of the same column. `ServerDataTable`'s
`readOnly` prop drops every inline affordance, for permission-gated views.

`EditableDataTable` props: `columns`, `data`, `getRowId`, `onCellEdit(rowId, columnId, value)`,
`enableSorting` (default `false`), `onRowClick`, `rowClassName`, `loading`, `fetching`,
`stickyHeader` (default `false`), `emptyMessage`, `skeletonRows`, `className`. You own the data:
apply the edit in `onCellEdit`.

## Live changes (glow what changed elsewhere)

A row that somebody else changed (the assistant acting for the person, a colleague, another
tab, a plugin) glows the cells whose values differ after the page refetches. The page owns the
signal and the refetch; the table only diffs and glows.

```tsx
const [liveChange, setLiveChange] = useState<LiveChange>();
useLiveChanges({                              // from @trf/app-shell
  entityTypes: ["purchase_invoice"],
  onChange: (batch) => {
    setLiveChange((c) => ({ version: (c?.version ?? 0) + 1, reason: batch.reason, ids: batch.ids, view }));
    void queryClient.invalidateQueries({ queryKey: ["purchase-invoices"] }, { cancelRefetch: false });
  },
});
<ServerDataTable liveChange={liveChange} fetching={query.isFetching && !query.isLoading} ... />
```

- `version` grows with every batch; the table snapshots the rows on screen when it changes and
  diffs them against the next rows that arrive (or the end of the refetch, if the rows came back
  identical).
- `reason`: `"external"` glows the rows in `ids` (cells that changed; a whole new row glows as
  one); `"resync"` tints every row that differs after a gap in the signal; `"local"` and
  `"navigation"` glow nothing and only set a new baseline.
- `view` is the identity of what is shown (organisation, filters, sort, page, dates). Rows that
  arrive under another view are a new baseline, never a glow, so paging during a refetch cannot
  light up unrelated rows. Leave the token out of it: a renewal refetches the same view.
- The tint is the `change` token; the animation is `data-live="cell" | "row"` styled in
  `tokens.css` (1.3 s, a static tint under `prefers-reduced-motion`).
- Detail pages use `useChangeHighlight(value, trigger)`: bump `trigger` on every refresh caused
  elsewhere and spread `props` on the element around the field; it glows only when the value
  differs across that refresh.
- What a batch looks like once it settles: a changed cell crossfades from its old content (an
  inert copy captured when the batch arrived) and glows; a new row glows whole; a row that no
  longer belongs to the view is kept as an inert copy at its place, glows, then collapses while
  the rows below slide up (rows leaving together start 40 ms apart); rows that paged in to fill
  the gap fade in without a tint; a row that re-sorted slides to its new place over the rows it
  displaced, which slide one slot. Exited rows are dropped from the selection
  (`onLiveRowsExit`). Counts and the pager update with the data, not after the wave.
- Reduced motion captures nothing: cells and fields get a static tint, exits simply disappear.
- Demo: the kitchen sink's ServerDataTable section has "Sum elsewhere", "Date elsewhere" and
  "Filter, then leave" buttons, one per animation.

## Rules

- Keep `DataTable` for small in-memory sets; use `ServerDataTable` when the server
  owns paging/sorting/filtering.
- Sorting is server-side only. A column shows a sortable header only where its backend
  supports that sort field.
- Full width via `Page size="full"` (the `TablePage` default). Table pages own their
  width; detail/form pages wrap in `<Page size="lg">`.

## Related

- [Table & DataTable](./table.md) · [Layout & Page](./layout.md)
- [13 AI Coding Guidelines](../13-ai-coding-guidelines.md) · [03 Design Tokens](../03-design-tokens.md)
- Full plan: `docs/PLAN-server-data-table.md`
