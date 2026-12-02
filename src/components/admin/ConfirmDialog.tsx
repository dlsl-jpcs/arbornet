"use client";

import { useEffect, useRef, type ReactNode } from "react";

type Props = {
  open: boolean;
  title: string;
  children?: ReactNode;
  confirmLabel: string;
  /** Red button for destructive actions. */
  destructive?: boolean;
  busy?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
};

/** Modal confirmation on a native <dialog>: focus is trapped, Escape cancels, focus returns on close. */
export function ConfirmDialog({ open, title, children, confirmLabel, destructive, busy, onConfirm, onCancel }: Props) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-labelledby="confirm-title"
      onCancel={(e) => {
        e.preventDefault();
        onCancel();
      }}
      className="m-auto w-[min(92vw,440px)] rounded-[20px] border border-line bg-page p-0 text-primary shadow-2xl backdrop:bg-primary/40"
    >
      <div className="flex flex-col gap-4 p-6">
        <h2 id="confirm-title" className="font-heading text-h3 font-bold leading-tight">
          {title}
        </h2>
        {children && <div className="text-muted">{children}</div>}
        <div className="flex flex-wrap justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={onCancel}
            className="min-h-11 rounded-full border-[1.5px] border-action px-6 font-heading font-semibold text-accent hover:bg-action/10"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={onConfirm}
            className={`min-h-11 rounded-full px-6 font-heading font-semibold text-on-dark disabled:opacity-70 ${
              destructive ? "bg-[#9a3b2a] hover:bg-[#832f20]" : "bg-action hover:bg-[#3d5430]"
            }`}
          >
            {busy ? "Working…" : confirmLabel}
          </button>
        </div>
      </div>
    </dialog>
  );
}
