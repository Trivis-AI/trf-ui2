import * as React from "react";
import { cn } from "../../lib/utils";
import { pageSizeClass, type PageSize } from "../page";
import { H1 } from "../typography";
import { Field } from "../ui/field";
import { TableSearch, TablePagination } from "./table-toolbar";

export interface TablePageProps {
  /** Optional since the app-shell breadcrumb bar names the page; omit together
   * with the actions to drop the header row entirely. */
  title?: React.ReactNode;
  description?: React.ReactNode;

  // Header actions: structured so order and variant cannot drift page to page.
  /** Rendered rightmost, the primary CTA (e.g. "New invoice"). */
  primaryAction?: React.ReactNode;
  /** Rendered left of the primary action (secondary/ghost utilities). */
  secondaryActions?: React.ReactNode;

  /** Quick-filter search, rendered on the same row as the filters. Omit to hide. */
  search?: {
    value: string;
    onChange: (value: string) => void;
    placeholder?: string;
    /** Optional label above the input, aligning it with Field-wrapped filters. */
    label?: React.ReactNode;
    /**
     * The search takes the cursor when the page opens, so a person can type what they are
     * looking for straight away (see usePageFocus). Default true. Pass false where the table
     * is not what the page is about: a table inside a tab or under a form.
     */
    pageFocus?: boolean;
  };
  /** A TableColumnOptions menu (pass iconOnly), right-aligned on the filter row. */
  columnOptions?: React.ReactNode;
  /** List/gallery switch, e.g. `<TableViewToggle>`. Sits beside the column options. */
  viewToggle?: React.ReactNode;

  /** Filter controls, shown on one row with the search (wrap in TableFilterBar). */
  filters?: React.ReactNode;

  /**
   * Full-width strip between the filter row and the table, for state the reader
   * must not miss — a TableFilterNotice above all. Not for errors or empty
   * states, which belong to the table itself.
   */
  notice?: React.ReactNode;

  /** Page max width. Default "full". */
  size?: PageSize;

  /** Built-in pagination footer. */
  pagination?: {
    pageIndex: number;
    pageCount: number;
    rowCount?: number;
    onPageChange: (index: number) => void;
  };

  /** The ServerDataTable. */
  children: React.ReactNode;
  className?: string;
}

/**
 * Full-width table page frame. Region order, top to bottom: header -> filter row
 * (search + filters, column options right-aligned) -> notice -> table ->
 * pagination footer.
 * Bulk actions live on the table itself (ServerDataTable.bulkActions replaces the
 * column-header row while rows are selected). The app owns *what* goes in each
 * region; the organism owns *where* it goes, so pages cannot drift apart.
 */
export function TablePage({
  title,
  description,
  primaryAction,
  secondaryActions,
  search,
  columnOptions,
  viewToggle,
  filters,
  notice,
  size = "full",
  pagination,
  children,
  className,
}: TablePageProps) {
  return (
    // px-6 matches Page's gutter so full-width list pages and constrained pages share the same left edge.
    // Anchored left like Page: a capped size stops at its width instead of centering.
    <div className={cn("flex w-full flex-col gap-4 px-6 py-6", pageSizeClass(size), className)}>
      {/* Header (skipped entirely when the shell bar carries title and actions) */}
      {(title != null || description != null || primaryAction || secondaryActions) && (
        <div className="flex items-start justify-between gap-4">
          <div className="flex flex-col gap-1">
            {title != null && <H1>{title}</H1>}
            {description != null && (
              <p className="text-sm text-muted-foreground">{description}</p>
            )}
          </div>
          {(secondaryActions || primaryAction) && (
            <div className="flex shrink-0 items-center gap-2">
              {secondaryActions}
              {primaryAction}
            </div>
          )}
        </div>
      )}

      {/* Filter row: search, filters, and column options share one row */}
      {(search || filters || columnOptions || viewToggle) && (
        <div className="flex flex-wrap items-end gap-3">
          {search && (search.label != null ? (
            <Field label={search.label}>
              <TableSearch
                value={search.value}
                onChange={search.onChange}
                placeholder={search.placeholder}
                pageFocus={search.pageFocus ?? true}
              />
            </Field>
          ) : (
            <TableSearch
              value={search.value}
              onChange={search.onChange}
              placeholder={search.placeholder}
              pageFocus={search.pageFocus ?? true}
            />
          ))}
          {filters}
          {(viewToggle || columnOptions) && (
            <div className="ml-auto flex items-center gap-2">
              {viewToggle}
              {columnOptions}
            </div>
          )}
        </div>
      )}

      {/* Notice: filter state that must stay visible while the table is read */}
      {notice}

      {/* Table (its header row becomes the bulk toolbar when rows are selected) */}
      {children}

      {/* Pagination footer */}
      {pagination && (
        <TablePagination
          pageIndex={pagination.pageIndex}
          pageCount={pagination.pageCount}
          rowCount={pagination.rowCount}
          onPageChange={pagination.onPageChange}
        />
      )}
    </div>
  );
}
