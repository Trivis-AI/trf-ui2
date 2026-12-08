import * as React from "react";
import { ImageUp, X } from "lucide-react";
import { cn } from "../lib/utils";
import { tr } from "../lib/i18n";
import { Button } from "./ui/button";

export interface ImageUploadProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange"> {
  /** URL of the image to show (a stored one, or an object URL of a fresh pick). */
  src?: string | null;
  /** A picked or dropped image file. Upload it and pass the result back as `src`. */
  onFile: (file: File) => void;
  /** Shows a remove button over the image. */
  onRemove?: () => void;
  /** File types the picker offers. */
  accept?: string;
  disabled?: boolean;
  /** Text in the empty state. */
  placeholder?: React.ReactNode;
}

/**
 * One image, picked or dropped: a logo, a signature, a stamp. Shows the image when there is
 * one, a dashed drop target when there is not. It never uploads by itself; the caller owns
 * the request and what `src` is afterwards. For a list of files use `AttachmentDropzone`.
 */
export function ImageUpload({
  src,
  onFile,
  onRemove,
  accept = "image/png,image/jpeg,image/svg+xml,image/webp",
  disabled = false,
  placeholder,
  className,
  ...props
}: ImageUploadProps) {
  const input = React.useRef<HTMLInputElement>(null);
  const [over, setOver] = React.useState(false);
  // A dropped file skips the picker's filter, so `accept` is checked here too.
  const allowed = accept.split(",").map((a) => a.trim().toLowerCase()).filter(Boolean);
  const fits = (f: File) =>
    allowed.some((a) =>
      a.endsWith("/*") ? f.type.startsWith(a.slice(0, -1))
        : a.startsWith(".") ? f.name.toLowerCase().endsWith(a)
          : f.type === a,
    );
  const take = (files: FileList | null) => {
    const file = files && Array.from(files).find(fits);
    if (file) onFile(file);
  };
  return (
    <div
      className={cn("relative flex h-28 w-full items-center justify-center rounded-lg border border-dashed border-input bg-field", over && "border-primary bg-accent", src && "border-solid", className)}
      onDragOver={(e) => {
        if (disabled) return;
        e.preventDefault();
        setOver(true);
      }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => {
        if (disabled) return;
        e.preventDefault();
        setOver(false);
        take(e.dataTransfer.files);
      }}
      {...props}
    >
      <input
        ref={input}
        type="file"
        accept={accept}
        disabled={disabled}
        className="sr-only"
        tabIndex={-1}
        onChange={(e) => {
          take(e.target.files);
          e.target.value = "";
        }}
      />
      {src ? (
        <>
          <img src={src} alt="" className="max-h-full max-w-full object-contain p-3" />
          <div className="absolute right-1.5 top-1.5 flex gap-1">
            <Button variant="secondary" size="sm" disabled={disabled} onClick={() => input.current?.click()}>
              {tr("<trn-ui-image-replace>", "Replace")}
            </Button>
            {onRemove && (
              <Button variant="secondary" size="icon" className="size-8" disabled={disabled} onClick={onRemove} aria-label={tr("<trn-ui-image-remove>", "Remove image")}>
                <X />
              </Button>
            )}
          </div>
        </>
      ) : (
        <button
          type="button"
          disabled={disabled}
          onClick={() => input.current?.click()}
          className="flex size-full flex-col items-center justify-center gap-1.5 rounded-lg text-sm text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50"
        >
          <ImageUp className="size-5" />
          <span>{placeholder ?? tr("<trn-ui-image-choose>", "Choose an image or drop it here")}</span>
        </button>
      )}
    </div>
  );
}
