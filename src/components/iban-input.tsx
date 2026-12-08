import * as React from "react";
import { cn } from "../lib/utils";
import { Input } from "./ui/input";

/** Country code to IBAN length, for the countries Trivis customers bank in most. */
const IBAN_LENGTH: Record<string, number> = {
  EE: 20, LV: 21, LT: 20, FI: 18, SE: 24, DK: 18, NO: 15, DE: 22, PL: 28, NL: 18, BE: 16,
  FR: 27, ES: 24, IT: 27, IE: 22, GB: 22, AT: 20, CH: 21, CZ: 24, PT: 25, LU: 20,
};

/** Upper case, no spaces or other separators. The form to store and to send. */
export function normalizeIban(value: string): string {
  return value.replace(/[^0-9a-zA-Z]/g, "").toUpperCase();
}

/** Groups of four, as printed on a bank statement. */
export function formatIban(value: string): string {
  return normalizeIban(value).replace(/(.{4})(?=.)/g, "$1 ");
}

/**
 * True when the value is a well-formed IBAN: known length for its country (15 to 34 for the
 * rest) and a passing mod-97 check. It says nothing about whether the account exists.
 */
export function isValidIban(value: string): boolean {
  const iban = normalizeIban(value);
  if (!/^[A-Z]{2}[0-9]{2}[0-9A-Z]+$/.test(iban)) return false;
  const expected = IBAN_LENGTH[iban.slice(0, 2)];
  if (expected ? iban.length !== expected : iban.length < 15 || iban.length > 34) return false;
  const moved = iban.slice(4) + iban.slice(0, 4);
  let rest = 0;
  for (const ch of moved) {
    const digits = ch >= "A" ? String(ch.charCodeAt(0) - 55) : ch;
    for (const d of digits) rest = (rest * 10 + Number(d)) % 97;
  }
  return rest === 1;
}

/**
 * True when the value is as long as an IBAN of its country is (15 or more where the country
 * is not one we know the length of). It says nothing about the check digits: use it to tell
 * a number still being typed from a whole one that fails `isValidIban`.
 */
export function isFullLengthIban(value: string): boolean {
  const iban = normalizeIban(value);
  const expected = IBAN_LENGTH[iban.slice(0, 2)];
  return expected ? iban.length >= expected : iban.length >= 15;
}

export interface IbanInputProps extends Omit<React.ComponentProps<typeof Input>, "value" | "onChange" | "type"> {
  /** The IBAN in any spacing. */
  value: string;
  /** Fires with the normalized value (upper case, no spaces). */
  onValueChange: (value: string) => void;
}

/** How many letters and digits come before position `at`. */
const keptBefore = (text: string, at: number) => normalizeIban(text.slice(0, at)).length;

/**
 * A text field for a bank account number: shows it in groups of four in the mono face, hands
 * back the compact form. Validation is the caller's (`isValidIban`), so the caller decides
 * when to complain; pass `aria-invalid` and put the message in the `Field`.
 *
 * The spaces are the field's own. The caret stays after the same letter or digit when they
 * move, and Backspace or Delete next to a space takes the character beyond it.
 */
export const IbanInput = React.forwardRef<HTMLInputElement, IbanInputProps>(
  ({ value, onValueChange, onKeyDown, className, ...props }, ref) => {
    const inner = React.useRef<HTMLInputElement>(null);
    React.useImperativeHandle(ref, () => inner.current as HTMLInputElement);
    // Where the caret goes after the next render, counted in letters and digits.
    const caret = React.useRef<number | null>(null);
    const shown = formatIban(value);

    React.useLayoutEffect(() => {
      const el = inner.current;
      const n = caret.current;
      caret.current = null;
      if (!el || n === null || document.activeElement !== el) return;
      let pos = 0;
      for (let seen = 0; pos < shown.length && seen < n; pos++) if (shown[pos] !== " ") seen++;
      el.setSelectionRange(pos, pos);
    });

    const change = (next: string, at: number) => {
      caret.current = at;
      onValueChange(next.slice(0, 34));
    };

    return (
      <Input
        ref={inner}
        type="text"
        inputMode="text"
        autoComplete="off"
        autoCapitalize="characters"
        spellCheck={false}
        value={shown}
        onChange={(e) => {
          const el = e.target;
          change(normalizeIban(el.value), keptBefore(el.value, el.selectionStart ?? el.value.length));
        }}
        onKeyDown={(e) => {
          onKeyDown?.(e);
          if (e.defaultPrevented) return;
          const el = e.currentTarget;
          const at = el.selectionStart ?? 0;
          if (at !== el.selectionEnd) return;
          const raw = normalizeIban(el.value);
          const n = keptBefore(el.value, at);
          if (e.key === "Backspace" && at > 0 && el.value[at - 1] === " ") {
            e.preventDefault();
            change(raw.slice(0, n - 1) + raw.slice(n), n - 1);
          } else if (e.key === "Delete" && el.value[at] === " ") {
            e.preventDefault();
            change(raw.slice(0, n) + raw.slice(n + 1), n);
          }
        }}
        className={cn("font-mono", className)}
        {...props}
      />
    );
  }
);
IbanInput.displayName = "IbanInput";
