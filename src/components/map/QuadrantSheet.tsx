"use client";

import { useRef } from "react";
import { Icon } from "@/components/ui/Icon";
import { useBackToClose } from "@/components/layout/useBackToClose";
import { useModalFocus } from "@/components/layout/useModalFocus";
import type { Quadrant } from "@/data/types";
import { QuadrantSpeciesList } from "./QuadrantSpeciesList";

/** Bottom sheet listing a quadrant's species on touch screens. Back, Escape and the button all close it. */
export function QuadrantSheet({ quadrant, onClose }: { quadrant: Quadrant | null; onClose: () => void }) {
  const open = quadrant !== null;
  const requestClose = useBackToClose(open, onClose, "quadrant");
  const ref = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  useModalFocus(open, ref, closeRef, requestClose);

  if (!quadrant) return null;
  const headingId = `quadrant-sheet-${quadrant.id}`;
  return (
    <>
      <div aria-hidden="true" onClick={requestClose} className="fixed inset-0 z-40 bg-primary/40" />
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-labelledby={headingId}
        className="fixed inset-x-0 bottom-0 z-50 flex max-h-[88dvh] flex-col rounded-t-3xl bg-page shadow-[0_-12px_32px_rgba(90,74,59,0.18)] motion-safe:animate-[sheet-up_320ms_ease-out]"
      >
        <button
          ref={closeRef}
          type="button"
          onClick={requestClose}
          aria-label="Close species list"
          className="absolute right-3 top-3 grid size-11 place-items-center rounded-full border-[1.5px] border-field-line bg-page text-primary"
        >
          <Icon name="close" size={20} />
        </button>
        <div className="overflow-y-auto px-5 pb-6 pr-16 pt-5">
          <QuadrantSpeciesList quadrant={quadrant} headingId={headingId} />
        </div>
      </div>
    </>
  );
}
