import * as React from "react";
import { FileUp } from "lucide-react";
import { cn } from "../lib/utils";
import { useFileDrop } from "../hooks/useFileDrop";
import { Button } from "./ui/button";
import { Spinner } from "./ui/spinner";

export interface FileDropRowProps {
  /** What to drop here ("Your latest balance sheet or annual report"). */
  title: React.ReactNode;
  /** A quiet line under it: the formats, what happens to the file. */
  hint?: React.ReactNode;
  /** The picker button's label ("Choose a file"). */
  browseLabel: React.ReactNode;
  /** The one file dropped or picked. Uploading it is the caller's work. */
  onFile?: (file: File) => void;
  /**
   * Takes several files at once (a pile of supplier invoices): every fitting file dropped or
   * picked, in one call. With it the picker allows a multiple choice and `onFile` is not called.
   */
  onFiles?: (files: File[]) => void;
  /** As on a file input: mime types and ".ext" endings, comma separated. Checked on a drop too. */
  accept?: string;
  /**
   * The files dropped or picked that `accept` leaves out, so the caller can say that they were
   * not taken. Without it such a file is left out silently, which reads as a page that did nothing.
   * Called after `onFile` or `onFiles` when one drop holds both kinds.
   */
  onRejected?: (files: File[]) => void;
  disabled?: boolean;
  /** The file is on its way: a spinner in place of the icon, no button. */
  busy?: boolean;
  /** In place of the default icon (a tick once the file is in). */
  icon?: React.ReactNode;
  /** In place of the picker button (a link to where the file went). */
  action?: React.ReactNode;
  className?: string;
}

/**
 * A place to drop one file (or several, with `onFiles`), as a row: an icon, what to drop, a quiet hint and a button that
 * opens the picker. The whole row takes the drop. It never uploads: `onFile` hands the file
 * over and the caller shows what became of it through `title`, `hint`, `busy`, `icon` and
 * `action`. A file `accept` leaves out goes to `onRejected`: say there that it was not taken.
 * For an image shown in place use `ImageUpload`, for a list of files
 * `AttachmentDropzone`.
 */
export function FileDropRow({
  title, hint, browseLabel, onFile, onFiles, accept, onRejected, disabled = false, busy = false, icon, action, className,
}: FileDropRowProps) {
  // A dropped file skips the picker's filter, so `accept` is checked here too.
  const allowed = (accept ?? "").split(",").map((a) => a.trim().toLowerCase()).filter(Boolean);
  const fits = (f: File) =>
    allowed.length === 0 ||
    allowed.some((a) =>
      a.endsWith("/*") ? f.type.startsWith(a.slice(0, -1))
        : a.startsWith(".") ? f.name.toLowerCase().endsWith(a)
          : f.type === a,
    );
  const off = disabled || busy;
  const { isDragging, dropzoneProps, inputProps, open } = useFileDrop({
    onFiles: (files) => {
      const fitting = files.filter(fits);
      const rejected = files.filter((f) => !fits(f));
      if (onFiles) {
        if (fitting.length) onFiles(fitting);
      } else if (fitting[0]) {
        onFile?.(fitting[0]);
      }
      // Last, so a caller that clears its messages when files arrive still shows this one.
      if (rejected.length) onRejected?.(rejected);
    },
    accept,
    multiple: !!onFiles,
    disabled: off,
  });
  return (
    <div
      {...dropzoneProps}
      data-dragging={isDragging || undefined}
      className={cn(
        "flex flex-wrap items-center gap-x-4 gap-y-3 rounded-lg border border-dashed border-input bg-field p-4 transition-colors",
        isDragging && "border-primary bg-accent",
        disabled && "opacity-50",
        className,
      )}
    >
      <input {...inputProps} className="sr-only" />
      <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-muted text-muted-foreground [&_svg]:size-5" aria-hidden="true">
        {busy ? <Spinner size="sm" /> : icon ?? <FileUp />}
      </span>
      <span className="flex min-w-0 flex-1 basis-48 flex-col gap-0.5">
        <span className="text-sm font-medium">{title}</span>
        {hint != null && <span className="text-xs text-muted-foreground">{hint}</span>}
      </span>
      {action ?? (!busy && (
        <Button type="button" variant="secondary" className="shrink-0" disabled={off} onClick={open}>
          {browseLabel}
        </Button>
      ))}
    </div>
  );
}
