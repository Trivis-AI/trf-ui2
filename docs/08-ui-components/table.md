# Table & DataTable

> **Status: ready** · source: `src/components/ui/table.tsx` (primitives), `src/components/data-table.tsx` (DataTable)

Two tiers. Pick the lightest one that does the job.

## Tier 1 — `Table` primitives (dependency-free)

For **simple/static** tables: totals, detail rows, small lists with no interactivity.

```tsx
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@trf/ui2";

<Table>
  <TableHeader>
    <TableRow><TableHead>Item</TableHead><TableHead className="text-right">Amount</TableHead></TableRow>
  </TableHeader>
  <TableBody>
    <TableRow><TableCell>Net</TableCell><TableCell className="text-right">€1,000.00</TableCell></TableRow>
  </TableBody>
</Table>
```
Parts: `Table, TableHeader, TableBody, TableFooter, TableRow, TableHead, TableCell, TableCaption`.
Zero dependencies — these are plain token-styled HTML.

### Editable cells

For a table people type into (invoice rows, purchase rows), the cell is the field. An
`<Input variant="cell">` draws nothing of its own and fills the cell; `<TableCell editable>`
has no padding and shows every state in its place, each the way a field of the theme looks:
on hover the field background with the field's border drawn inside the cell, while the
input has focus the field-focus background with a 2px inset ring in `cell-ring` (the field
ring, or in Default the active border colour, since Default draws no ring), and `invalid`
adds an inset destructive ring. States live on the cell, so there is no box inside a box,
and the row reads as one surface with the figures beside it.

```tsx
<TableCell editable invalid={qty === 0}>
  <Input variant="cell" aria-label="Quantity" aria-invalid={qty === 0 || undefined}
    inputMode="decimal" className="text-right font-mono tabular-nums" value={qty} onChange={…} />
</TableCell>
```

A select or a date in such a row works the same way: `SelectTrigger` and `DatePicker` take
`variant="cell"`, draw nothing of their own, and the cell also shows the open state while
their popup is up.

```tsx
<TableCell editable>
  <Select value={rateId} onValueChange={setRateId}>
    <SelectTrigger variant="cell" aria-label="VAT rate" className="justify-end font-mono tabular-nums">
      <SelectValue />
    </SelectTrigger>
    <SelectContent align="end">…</SelectContent>
  </Select>
</TableCell>
<TableCell editable>
  <DatePicker variant="cell" value={due} onChange={setDue} clearable placeholder="—" />
</TableCell>
```

`editable` sets `group`, so an icon button inside the cell can fade in on hover with
`group-hover:opacity-100`. Read-only figure cells beside editable ones use `py-0` so the row
keeps the input's height. Demo: "Line items" in the kitchen sink; `EditableGrid` is built the
same way.

### Column layout: order, visibility and widths people set themselves

A rows table (invoice rows, purchase rows) can let each person arrange it, and remember that
in their browser. Three parts, all optional on their own:

- `useColumnLayout(key, { order, hidden })` holds the order, the visibility and the dragged
  widths, and stores them in `localStorage` under `trf.table-columns.<key>` on every change.
  Per browser, not per person or organisation. Nothing is written until something changes, so
  a person who never touches the layout follows the app's defaults as they evolve; a column
  the table gains later is appended and takes its default visibility.
- `TableColumnOptions` is the menu for order and visibility. Give it `onReset={layout.reset}`
  and `canReset={layout.customized}` for a "Reset to default" line.
- `Table` takes the widths: `columns` (the rendered column ids, left to right), `columnWidths`
  and `onColumnWidthsChange`. Each `<TableHead column="id">` then gets a drag handle on its
  right edge. A column that must keep its width (a pinned actions column) goes in
  `fixedColumns` with its pixel width. A table of figures names the column that follows the
  screen in `elasticColumns`, see below.

```tsx
const layout = useColumnLayout("purchase-invoice-rows", {
  order: COLUMNS.map((c) => c.id),
  hidden: ["dimensions"],
});
const visible = layout.order.filter((id) => layout.visibility[id] !== false);

<TableColumnOptions iconOnly columns={options}
  visibility={layout.visibility} onVisibilityChange={layout.setVisibility}
  order={layout.order} onOrderChange={layout.setOrder}
  onReset={layout.reset} canReset={layout.customized} />

<Table columns={[...visible, "actions"]} fixedColumns={{ actions: 96 }}
  elasticColumns={["description"]}
  columnWidths={layout.widths} onColumnWidthsChange={layout.setWidths}>
  <TableHeader>
    <TableRow>
      {visible.map((id) => <TableHead key={id} column={id}>{label(id)}</TableHead>)}
      <TableHead column="actions" />
    </TableRow>
  </TableHeader>
  …
</Table>
```

How the widths behave:

- **Until somebody drags, nothing changes.** The table keeps its automatic layout. The first
  drag measures every column as rendered; from then on the table is `table-layout: fixed`
  with a `<colgroup>`.
- **Dragging an edge moves width across it.** The column beside the edge grows and the columns
  on the other side give the width up, the nearest first, each down to `minColumnWidth`
  (40px). The table keeps its width, so the handle stays under the pointer and the page does
  not start to scroll sideways. The last column has no handle. `minColumnWidths` sets another
  minimum for single columns: `{ qty: 104 }` for a quantity field with its unit inside.
- **The table still follows the screen** (a narrower window, the AI panel opening). How is
  your choice:
  - **With `elasticColumns`** (a table of figures, every rows table): the named columns,
    usually `["description"]`, take whatever the screen adds or takes away. Every other
    column keeps exactly the width it was dragged to, so an amount is never cut short
    because the window got narrower. When the elastic columns are down to their minimum
    the table scrolls sideways.
  - **Without it** (a table of text): the widths are weights and every column grows and
    shrinks in proportion. Columns that were already narrow keep their width; the table
    scrolls only when every column is at its minimum. A column sized exactly to its widest
    figure loses a little at the first narrowing and shows an ellipsis, which is why
    figures want the mode above.
- **A fixed column's width is yours to declare.** If it is not exactly what the cell rendered
  at, the elastic columns take the difference on the first drag and nothing else moves.
- **Fixed layout clips.** Content no longer pushes a column wider, so cells get
  `overflow: hidden`. Put `truncate` on text cells. `max-w-*` on a cell has no effect once
  the table is sized.
- **Double-click a handle** for automatic widths again. The handle is a separator and takes
  the arrow keys.

Use the same `key` for the same table everywhere it renders, and a different one per table.
Demo: "Column layout" in the kitchen sink. The server-driven lists (`ServerDataTable`) take
order and visibility from the same hook; dragged widths there are not built yet.

## Tier 2 — `DataTable` (TanStack-powered)

For **interactive** tables: sorting, filtering, column reorder, inline editing. Built on
[TanStack Table](https://tanstack.com/table) + dnd-kit, with owned token-styled markup.

```tsx
import { DataTable, type ColumnDef, Badge } from "@trf/ui2";

const columns: ColumnDef<Invoice>[] = [
  { id: "number",   accessorKey: "number",   header: "Number" },
  { id: "customer", accessorKey: "customer", header: "Customer", meta: { editable: true } },
  { id: "status",   accessorKey: "status",   header: "Status",
    cell: ({ getValue }) => <Badge>{getValue() as string}</Badge> },
  { id: "total",    accessorKey: "total",    header: "Total",
    meta: { editable: true, align: "right" } },
];

<DataTable
  columns={columns}
  data={rows}
  enableSorting          // headers sort (default true)
  enableGlobalFilter     // shows a search box across all columns
  enableColumnReorder    // drag the grip to reorder columns
  pageSize={50}          // optional client pagination
  onCellEdit={(rowIndex, columnId, value) => updateRow(rowIndex, columnId, value)}
/>
```

### Props

| Prop | Default | Notes |
|---|---|---|
| `columns` / `data` | — | `ColumnDef` re-exported from `@trf/ui2` — don't import TanStack directly. **Every column needs an `id`** (required for reorder). |
| `enableSorting` | `true` | Click headers to sort. |
| `enableGlobalFilter` | `false` | Renders a Search input filtering all columns. |
| `enableColumnReorder` | `false` | Drag handle per header (dnd-kit). |
| `pageSize` | — | Omit = no pagination. |
| `onCellEdit` | — | Enables inline editing for columns with `meta.editable`. You own the data; update it here. |

### Inline editing

Mark a column `meta: { editable: true }` and pass `onCellEdit`. The cell becomes a seamless
inline text input (commit on blur / Enter, cancel on Escape). **Editing replaces the cell's
display renderer** — so an editable column shows the raw value, not a formatted one. If you need
formatted-display + edit-on-click, render a custom cell instead of using `meta.editable`.

## Tier 3 — `ServerDataTable` (server-driven)

For **large, server-driven list pages** (thousands of rows) where the server owns
paging, sorting, and filtering: purchase invoices, payments, products, sales invoices.
Comes with the `TablePage` organism, the `useTableQuery` state hook, toolbar drop-ins,
and standard cell renderers (`StatusCell`, `MoneyCell`, `DateCell`, ...).

`DataTable` (Tier 2) stays for small in-memory sets; `ServerDataTable` is a sibling,
not a replacement. See **[ServerDataTable, TablePage & cell renderers](./server-data-table.md)**.

## Rules

- Use **Tier 1** unless you need sort/filter/reorder/edit. Don't pull DataTable for a 5-row table.
- Use **Tier 3** when the server owns paging/sorting/filtering, not Tier 2's client models.
- DataTable pulls TanStack + dnd-kit; apps that never import it don't bundle those (tree-shaken).
- Column visuals come from tokens — don't restyle rows/cells with raw colors.

## Related

- [13 AI Coding Guidelines](../13-ai-coding-guidelines.md) · [03 Design Tokens](../03-design-tokens.md)
