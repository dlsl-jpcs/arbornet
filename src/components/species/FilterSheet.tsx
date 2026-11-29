"use client";

import { useCallback, useEffect, useRef, type ReactNode } from "react";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { OVERLAY_KEY, useBackToClose } from "@/components/layout/useBackToClose";

type Props = { open: boolean; onClose: () => void; resultLabel: string; children: ReactNode };

/** Bottom sheet holding the rank filters on phones and tablets. Back, Escape and the buttons all close it. */
export function FilterSheet({ open, onClose, resultLabel, children }: Props) {
  const requestClose = useBackToClose(open, onClose, "filters");
  const ref = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const openedAt = useRef("");

  /**
   * Closing with a button (or Escape) keeps whatever was picked. If the URL changed while the
   * sheet was open, the sheet's history entry now holds the new filters: unmark it and close
   * directly instead of popping it. Browser Back still pops it, which undoes those filters.
   */
  const closeKeepingChanges = useCallback(() => {
    const state = window.history.state;
    if (state?.[OVERLAY_KEY] === "filters" && window.location.href !== openedAt.current) {
      const rest = { ...state };
      delete rest[OVERLAY_KEY];
      window.history.replaceState(rest, "", window.location.href);
    }
    requestClose();
  }, [requestClose]);

  useEffect(() => {
    if (!open) return;
    openedAt.current = window.location.href;
    const returnTo = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        closeKeepingChanges();
      }
      if (e.key === "Tab" && ref.current) {
        const items = ref.current.querySelectorAll<HTMLElement>("button:not([disabled]), a[href], select:not([disabled])");
        const first = items[0];
        const last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previousOverflow;
      returnTo?.focus();
    };
  }, [open, closeKeepingChanges]);

  if (!open) return null;
  return (
    <>
      <div aria-hidden="true" onClick={closeKeepingChanges} className="fixed inset-0 z-40 bg-primary/40" />
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-label="Filters"
        className="fixed inset-x-0 bottom-0 z-50 flex max-h-[88dvh] flex-col rounded-t-3xl bg-page shadow-[0_-12px_32px_rgba(90,74,59,0.18)] motion-safe:animate-[sheet-up_320ms_ease-out]"
      >
        <div className="flex items-center justify-between gap-4 px-5 pb-2 pt-5">
          <h2 className="font-heading text-xl font-bold text-primary">Filters</h2>
          <button
            ref={closeRef}
            type="button"
            onClick={closeKeepingChanges}
            aria-label="Close filters"
            className="grid size-11 place-items-center rounded-full border-[1.5px] border-field-line text-primary"
          >
            <Icon name="close" size={20} />
          </button>
        </div>
        <div className="overflow-y-auto px-5 py-3">{children}</div>
        <div className="border-t border-line px-5 pb-5 pt-3">
          <Button fullWidth arrow={false} onClick={closeKeepingChanges}>
            Show {resultLabel}
          </Button>
        </div>
      </div>
    </>
  );
}
