# Where the cursor starts on a page: map and rollout

Status 2026-12-02: in production (trivis.ee) in all 14 shell apps. Versions: ui2 v7.36.0, app-shell
v0.61.7, frontinvoices v7.12.79, frontpurchase v7.26.7, frontproducts v7.1.5, frontcontracts v7.0.63,
frontcrm v7.0.122, frontledger v7.3.56, frontsettings v7.34.4, fronttables v7.0.58, frontitems v7.2.6,
frontlogin v7.7.16, and the shell alone in frontai v7.12.83, frontaudit v7.0.59, frontpayments v7.19.1,
frontreports v7.6.1.
Rule for app authors: `docs/17-app-layout-conventions.md` section 9.

## The problem

The shell puts the cursor in the menu search on every page load (and after an organisation is
picked) unless the page already has it. Moving between apps is a full page load. Almost no page
takes the cursor itself, and where a page's field appears a moment after the shell, the menu search
has already won. So a person who opens Sales invoices lands in the menu search, not in "Find".

## The fix

- `usePageFocus` (this repo, `src/hooks/usePageFocus.ts`): gives the cursor to a page's main field
  when the field appears. It takes it from nowhere, from what was clicked to get here, or from the
  still-empty menu search. It never takes it from someone typing, from an open dialog or menu, from
  an iframe, or on phones and touch screens.
- `TablePage` turns it on for its `search` by default (`search.pageFocus`, default true).
  `TableSearch` has `pageFocus` for standalone use.
- The shell marks its menu search `data-focus-fallback` (in `AppShellLayout.tsx`), and sets the
  mark to `hold` after an organisation is picked.

Tested in headless Chrome with a stand-in for the shell's search, 15 situations (same render, late
field, text already typed in the menu, dialog open, `pageFocus: false`, cursor on a clicked menu row,
typing in another field, standalone search with and without the prop, the hook on a plain field and
waiting for `enabled`, a list inside a dialog, cursor in an iframe, menu search holding). At 390 px
nothing takes the cursor.

Checked on staging in a signed-in browser, 37 page loads: every group A, B and C page read took the
cursor in its own field, and pages with nothing to type into kept the menu search. After switching
organisation on the contracts list (which has a search) the menu search held the cursor. Not seen:
frontsettings hr/employees and frontlogin billing/park (the test account has no HR access and is
not an owner, so neither page showed its field), fronttables tables/:tableId (no table opened).

## The map

246 routes in 14 apps were read on each app's `main` (2026-12-02). Before this work four route
families took the cursor on arrival: the AI chat, a new sales invoice (customer), a new purchase
invoice (supplier), and a new CRM lead.

### A. Fixed by the shared code alone (list search through `TablePage.search`)

Needs only the new ui2 and shell versions in the app.

| App | Page | Field |
|---|---|---|
| frontinvoices | invoices | Invoice no. or customer… |
| frontpurchase | invoices | Invoice no. or supplier… |
| frontpurchase | invoices/import | File name or supplier… |
| frontproducts | products | Search by name or SKU… |
| frontcontracts | contracts (and the app's index) | Search... |
| frontcrm | tasks, tasks/:taskNumber | Search tasks |
| frontledger | accounts | Search... |
| frontledger | entries | Search description… |
| frontsettings | hr/employees | Search by name… |
| fronttables | tables/:tableId | Search... (appears after the first rows load) |

### B. One line per page (the search is not passed through `TablePage.search`)

| App | Page | Field | Change |
|---|---|---|---|
| frontcrm | contacts | Search by name, phone or email | `pageFocus` on `TableSearch` |
| frontcrm | interactions (all four routes) | Search title or notes | `pageFocus` on `TableSearch` |
| frontcrm | new-businesses/:id | Search by name, code or address | `pageFocus` on `TableSearch` |
| frontitems | stock | Stock article or SKU | `usePageFocus` ref on `SearchInput` |
| frontitems | stock/reservations | Stock article, SKU or reference | same |
| frontitems | stock/documents | Number or reference | same |
| frontsettings | hr/documents | Search | `usePageFocus` ref on `Input` |

### C. New-record pages whose first control is a text field

`usePageFocus` ref on that field.

| App | Pages |
|---|---|
| frontledger | accounts/new, periods/new, currencies/new, mappings/new, dimension-types/new, dimension-types/:typeId/values/new, units/new |
| frontsettings | banks/new, employees/new, locations/new, projects/new |
| frontproducts | products/new |
| frontcontracts | contracts/new |
| frontcrm | contacts/new (partner and lead; replaces the lead-only `autoFocus`) |
| frontpurchase | settings/properties/new |
| frontinvoices | settings/properties/new |
| frontlogin | billing/redeem, manage-organization/members/add, billing/park |

### D. Already right, left as they are

frontai chat (index, chat, panel), frontinvoices invoices/new (customer), frontpurchase invoices/new
(supplier).

### E. Left alone on purpose

- **New-record pages that start with a select or a date**: frontledger entries/new and tax-rates/new,
  frontitems items/new and stock/documents/new, frontpayments payments/new, frontsettings
  hr/absences/new and hr/employees/new (opens on a choice of cards), frontreports
  ee-annual-reports/new, frontlogin new-organization (steps). Putting the cursor in a later field
  would skip the first one.
- **Existing records** (about 25 edit pages): a cursor in a saved record invites an accidental edit.
- **Settings pages with an add form on the page**: the five frontcrm admin pages, frontpayments
  series, frontsettings email-import, hr/payroll/transfers and hr/payroll/catalog.
- **Pages with nothing to type into**: about 35 lists whose only filters are selects and dates
  (audit log, payments, most of frontsettings, frontitems and frontledger), dashboards, reports
  and detail pages. The cursor stays in the menu search.
- **frontsupport**: not on the shell, so it has no menu search to fight. Four of its lists have a
  search that could take the hook; it is still on ui2 v7.25.1.
- **frontlogin public pages** (sign-in, consent): outside the shell.

## Rollout

Staging and production both done on 2026-12-02. frontai, frontaudit, frontpayments and frontreports
have no page field: they got only the shell bump (v0.61.7, which also stops the low-balance line being
squeezed by a long menu) and stay on their own ui2 version. On production every app's bundle was
checked for the new shell; the cursor itself was read in a browser on staging only.

## Decisions (Jaak, 2026-12-02)

- An organisation switch takes precedence: after one, the menu search has the cursor and no page
  field takes it back. The shell sets `data-focus-fallback="hold"` on its search until it loses
  the cursor.
- Build all groups, C included.
