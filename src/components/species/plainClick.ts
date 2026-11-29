import type { MouseEvent } from "react";

/** A normal left click — not ctrl/cmd/shift/alt or a non-primary button, which should open the link as usual. */
export function isPlainClick(e: MouseEvent): boolean {
  return e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey;
}
