"use client";

import Link from "next/link";
import { useEffect, useRef, type RefObject } from "react";
import { Icon } from "@/components/ui/Icon";
import { Wordmark } from "@/components/brand/Wordmark";
import { NAV_LINKS } from "@/data/nav";

type Props = {
  open: boolean;
  onClose: () => void;
  /** Closes without touching history, so link navigation isn't raced by history.back(). */
  onNavigate?: () => void;
  returnFocusRef: RefObject<HTMLElement | null>;
};

export function MenuPanel({ open, onClose, onNavigate, returnFocusRef }: Props) {
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const returnTo = returnFocusRef.current;
    closeRef.current?.focus();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key !== "Tab" || !panelRef.current) return;
      const items = panelRef.current.querySelectorAll<HTMLElement>("a[href], button:not([disabled])");
      if (!items.length) return;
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
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
      returnTo?.focus();
    };
  }, [open, onClose, returnFocusRef]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <button
        type="button"
        tabIndex={-1}
        aria-hidden="true"
        className="absolute inset-0 hidden bg-primary/30 md:block"
        onClick={onClose}
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label="Site menu"
        className="relative flex h-full w-full flex-col bg-page px-5 pb-8 pt-4 md:w-[440px] md:px-10 md:shadow-2xl"
      >
        <div className="flex items-center justify-between">
          <Wordmark size="small" />
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Close menu"
            className="grid size-11 place-items-center rounded-full border border-line bg-card text-primary"
          >
            <Icon name="close" size={22} />
          </button>
        </div>
        <nav aria-label="Main" className="mt-6">
          <ul>
            {NAV_LINKS.map((l) => (
              <li key={l.href} className="border-b border-line">
                <Link
                  href={l.href}
                  onClick={onNavigate ?? onClose}
                  className="flex items-center justify-between py-4 font-heading text-[1.875rem] font-bold text-primary hover:text-accent"
                >
                  {l.label}
                  <Icon name="arrow-right" size={22} />
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </div>
  );
}
