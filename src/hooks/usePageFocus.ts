import * as React from "react";

/**
 * Marks the field that holds the cursor when a page has nothing of its own to give it to: the
 * shell's menu search. A page's own field may take the cursor from it while it is still empty
 * and the mark's value is "". The shell sets the value to "hold" where the menu search must
 * keep the cursor whatever the page shows: after an organisation is picked, until the person
 * moves on.
 */
export const FOCUS_FALLBACK_ATTR = "data-focus-fallback";

/** Same gate as the shell's menu search: a real keyboard, and room for a sidebar. On a phone
 *  or a touch screen a focused field raises the keyboard over the page. */
const DESKTOP = "(min-width: 768px) and (pointer: fine)";

/** Layers that manage the cursor themselves. */
const OVERLAY =
  '[role="dialog"], [role="alertdialog"], [role="menu"], [role="listbox"], [data-radix-popper-content-wrapper]';
const OPEN_MODAL = '[role="dialog"][data-state="open"], [role="alertdialog"][data-state="open"]';

/** A place a person can be typing in. An iframe counts: the cursor may be in the page inside it. */
function isTypingTarget(el: Element): boolean {
  if (el instanceof HTMLInputElement) {
    return !["button", "submit", "reset", "checkbox", "radio", "range", "file", "color", "image"].includes(el.type);
  }
  return (
    el instanceof HTMLTextAreaElement ||
    el instanceof HTMLSelectElement ||
    el instanceof HTMLIFrameElement ||
    (el instanceof HTMLElement && el.isContentEditable)
  );
}

/**
 * Whether `el` may take the cursor now, as the field a person types into first on this page.
 * Yes when nothing has it, when it sits on what was clicked to get here (a menu row, a button,
 * a link) or on the still-empty fallback field. No when the fallback field is holding the
 * cursor (an organisation was just picked), when someone is typing elsewhere, when a
 * dialog or a menu is open, when `el` is hidden or lives in an overlay (which places the cursor
 * itself), and on phones and touch screens.
 */
export function canTakePageFocus(el: HTMLElement): boolean {
  if (typeof window === "undefined" || typeof document === "undefined") return false;
  if (el.offsetParent === null) return false;
  if (!window.matchMedia(DESKTOP).matches) return false;
  if (el.closest(OVERLAY)) return false;
  if (document.querySelector(OPEN_MODAL)) return false;
  const active = document.activeElement;
  if (!active || active === document.body || active === el) return true;
  if (active.closest(OVERLAY)) return false;
  if (isTypingTarget(active)) {
    return (
      active instanceof HTMLInputElement &&
      active.getAttribute(FOCUS_FALLBACK_ATTR) === "" &&
      active.value === ""
    );
  }
  return true;
}

/**
 * Puts the cursor in a page's main field when the page opens: a list's search, a chat's
 * prompt, the first field of a new record. Attach the returned ref to that field. One per
 * page. It acts once, when the field appears (or when `enabled` turns true, for a field that
 * should wait for its data), and only where `canTakePageFocus` allows, so it never pulls the
 * cursor away from someone who is already typing.
 *
 * `TablePage` does this for its search by itself. Reach for the hook on pages built another way.
 */
export function usePageFocus<T extends HTMLElement = HTMLInputElement>(enabled = true): React.RefObject<T | null> {
  const ref = React.useRef<T | null>(null);
  React.useEffect(() => {
    if (!enabled) return;
    const el = ref.current;
    if (el && canTakePageFocus(el)) el.focus({ preventScroll: true });
  }, [enabled]);
  return ref;
}
