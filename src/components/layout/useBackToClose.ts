"use client";

import { useCallback, useEffect, useRef } from "react";

/** `history.state` key marking the entry an open overlay owns. */
export const OVERLAY_KEY = "arbornetOverlay";
const KEY = OVERLAY_KEY;

/**
 * On phones, an open overlay owns one history entry so the Android back
 * button/gesture closes it instead of leaving the page.
 *
 * Idempotent by design: it keys off history.state, never pops from an effect
 * cleanup, so React StrictMode's double effects can't close it or leave a
 * stray entry. Returns `requestClose` for buttons/Escape: it pops our entry
 * (popstate then closes) or closes directly when no entry was pushed.
 */
export function useBackToClose(open: boolean, onClose: () => void, id: string) {
  const closeRef = useRef(onClose);
  useEffect(() => {
    closeRef.current = onClose;
  });

  useEffect(() => {
    if (!open || !window.matchMedia("(max-width: 767px)").matches) return;
    if (history.state?.[KEY] !== id) history.pushState({ ...(history.state ?? {}), [KEY]: id }, "");
    const onPop = () => {
      if (history.state?.[KEY] !== id) closeRef.current();
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, [open, id]);

  return useCallback(() => {
    if (history.state?.[KEY] === id) history.back();
    else closeRef.current();
  }, [id]);
}
