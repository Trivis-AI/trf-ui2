# Column layout people set themselves: plan and status

Status 2026-12-08: in production (trivis.ee) for purchase invoice rows and the purchase invoice
list. ui2 v7.37.0 (trivis merged), frontpurchase v7.27.3 (release pull request #51). Jaak tested on
staging first. The one new text is on services main (v7.16.155 on staging) and left for Tom's next
services release; until then the handle's screen-reader label is English.

Sales invoice rows, 2026-12-08: on staging (trf.is), not in production. ui2 v7.39.0 (elastic
columns, per-column minimums), frontinvoices v7.12.82. Checked on a local page with sample data,
not on the real page signed in: that is Jaak's staging test. Then production: ui2 `main` into
`trivis`, frontinvoices the same way (check `origin/trivis..origin/main` first for what else
rides along).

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
- For sales invoice rows (ui2 v7.39.0, frontinvoices v7.12.82):
  - `Table` gains `elasticColumns` and `minColumnWidths` (see the decisions below).
  - frontinvoices `InvoiceRowsSection.tsx`: order and hidden columns under the key
    `sales-invoice-rows`, shared by the draft and the confirmed view. Widths are per view: the
    draft's under the same key, the confirmed view's under `sales-invoice-rows-confirmed`. Reset
    clears both. `elasticColumns={['description']}`; a draft's columns go down to 64px, the
    quantity to 104px (it holds the unit), the description to 160px.

## Decisions taken while building

- localStorage, not a cookie. Tom said cookie; the behaviour he described (this browser always has
  this order) is the same, a cookie would travel with every request and the layouts of every table
  do not fit in one.
- Dragging keeps the table's width: the column beside the edge grows, the columns on the other
  side give way, nearest first. Tried first: only the next column gives way. That blocked the drag
  as soon as the neighbour was a narrow figure column.
- Widths are weights resolved against the container, so a layout made on a wide screen still fits
  with the AI panel open.
- Elastic columns, found on sales rows. That table gives the description every spare pixel, so
  each figure column is exactly as wide as its widest amount. In proportion mode any loss cut the
  amounts with an ellipsis: on the first drag (the actions column was declared half a pixel wider
  than it rendered) and on every narrower window. With `elasticColumns` the named column takes the
  difference, the others keep their exact width, and the table scrolls once the elastic column is
  at its minimum. Stored widths are rounded up to two decimals for the same reason. Proportion
  mode is unchanged for tables that do not name an elastic column.
- Sales rows keep widths per view. A draft's cells are fields (quantity with its unit, the tax
  rate picker) and a confirmed row's are figures, so a width dragged on one would squeeze the
  other.

## Left to do

1. Done: Jaak's staging test and the production release of ui2 and frontpurchase.
2. services to production with Tom's next release (carries `<trn-ui-resize-column>`).
3. Merit's default column order for purchase rows, from Tom: set it in `ROW_COLUMN_META`
   (frontpurchase `InvoiceEdit.tsx`).
4. Sales invoice rows: Jaak's staging test, then production (see the status above). Then the
   five lists.
5. Purchase rows: add `elasticColumns={['description']}` with the next ui2 bump there. Its
   columns have spare width, so the first drag does not cut anything, but a narrower window
   still shrinks the amounts in proportion.
6. Dragged widths in `TableView` / `ServerDataTable` (the lists). Not built: those tables size
   columns through `meta.width` and have their own overflow handling, which the fixed layout has
   to be fitted into.
