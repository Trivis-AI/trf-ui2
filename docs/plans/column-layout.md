# Column layout people set themselves: plan and status

Status 2026-12-08: on staging (trf.is). ui2 v7.37.0, services v7.16.155 (the one new text),
frontpurchase v7.27.3. Checked in the kitchen sink ("Column layout") before release; the purchase
invoice page itself has not been looked at signed in yet. Not in production.

## The ask

Tom, 2026-12-08: on purchase invoice rows people want to change the column widths and the column
order, as Merit lets them, and have the browser remember it (Merit does not). Merit's default
order is also different from ours.

## What existed

- Order and visibility: `TableColumnOptions`, used by seven tables (purchase rows, sales rows, and
  the invoice, purchase, task, payment and product lists). State was plain React state everywhere
  except the purchase invoice list.
- Remembering: `frontpurchase/src/lib/tableColumns.ts` (Tom, 2026-08-16), localStorage, used by the
  purchase invoice list only.
- Width: nothing.

## What is built

- `useColumnLayout(key, { order, hidden })` in ui2: order, visibility and widths, stored under
  `trf.table-columns.<key>`. Same key prefix and shape as Tom's helper, so stored layouts carry
  over. Widths are an added field.
- `Table` (the primitive): `columns`, `columnWidths`, `onColumnWidthsChange`, `fixedColumns`,
  `minColumnWidth`; `TableHead column="id"` draws the handle. Behaviour is described in
  `docs/08-ui-components/table.md`.
- `TableColumnOptions`: `onReset` and `canReset` for "Reset to default".
- frontpurchase: the rows table in `InvoiceEdit.tsx` uses all three under the key
  `purchase-invoice-rows`; the list uses the hook under its old key `purchase-invoices`;
  `lib/tableColumns.ts` is deleted.
- services: one new text, `<trn-ui-resize-column>`, in all eleven languages.

## Decisions taken while building

- localStorage, not a cookie. Tom said cookie; the behaviour he described (this browser always has
  this order) is the same, a cookie would travel with every request and the layouts of every table
  do not fit in one.
- Dragging keeps the table's width: the column beside the edge grows, the columns on the other
  side give way, nearest first. Tried first: only the next column gives way. That blocked the drag
  as soon as the neighbour was a narrow figure column.
- Widths are weights resolved against the container, so a layout made on a wide screen still fits
  with the AI panel open.

## Left to do

1. Jaak looks at a purchase invoice on purchase.trf.is: drag, reorder, reload, reset; check the
   actions column on a draft (fixed at 104px once widths are set, an estimate).
2. Production after that look: ui2, services and frontpurchase.
3. Merit's default column order for purchase rows, from Tom: set it in `ROW_COLUMN_META`
   (frontpurchase `InvoiceEdit.tsx`).
4. The other six tables: sales invoice rows (frontinvoices `InvoiceRowsSection.tsx`, an editable
   table, so check the inputs in narrow columns), then the five lists.
5. Dragged widths in `TableView` / `ServerDataTable` (the lists). Not built: those tables size
   columns through `meta.width` and have their own overflow handling, which the fixed layout has
   to be fitted into.
