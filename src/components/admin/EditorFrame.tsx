"use client";

import Link from "next/link";
import { useEffect, useRef, type FormEvent, type ReactNode } from "react";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "./ConfirmDialog";

type Props = {
  tab: "edit" | "preview";
  onTab: (tab: "edit" | "preview") => void;
  /** Validation messages; non-empty shows the summary. */
  errors: string[];
  /** A save failure (e.g. storage full). */
  formError?: string;
  /** Bump to move focus to the summary (after a failed save). */
  attempt: number;
  dirty: boolean;
  isNew: boolean;
  newLabel: string;
  backHref: string;
  submitLabel: string;
  guard: { pendingLeave: boolean; stay: () => void; leave: () => void };
  leaveName: string;
  onSubmit: (e: FormEvent) => void;
  edit: ReactNode;
  preview: ReactNode;
};

/** Edit/Preview tabs, error summary, sticky save bar and unsaved-changes dialog shared by the post and publication editors. */
export function EditorFrame(p: Props) {
  const summary = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (p.attempt > 0) summary.current?.focus();
  }, [p.attempt]);

  return (
    <form noValidate onSubmit={p.onSubmit} className="flex flex-col gap-6">
      <div role="group" aria-label="Edit or preview" className="inline-flex w-fit gap-1 rounded-full bg-subtle p-1">
        {(["edit", "preview"] as const).map((t) => (
          <button
            key={t}
            type="button"
            aria-pressed={p.tab === t}
            onClick={() => p.onTab(t)}
            className={`min-h-11 rounded-full px-6 font-heading font-semibold ${p.tab === t ? "bg-action text-on-dark" : "text-primary hover:bg-card/60"}`}
          >
            {t === "edit" ? "Edit" : "Preview"}
          </button>
        ))}
      </div>

      {(p.errors.length > 0 || p.formError) && p.tab === "edit" && (
        <div
          ref={summary}
          tabIndex={-1}
          role="alert"
          className="mx-auto w-full max-w-3xl rounded-[20px] border-[1.5px] border-[#9a3b2a] bg-card p-5 outline-none"
        >
          <p className="font-heading font-bold text-[#9a3b2a]">
            {p.formError ?? `Fix ${p.errors.length} ${p.errors.length === 1 ? "thing" : "things"} before saving:`}
          </p>
          {!p.formError && (
            <ul className="mt-2 list-disc pl-5 text-sm">
              {p.errors.map((m, i) => (
                <li key={i}>{m}</li>
              ))}
            </ul>
          )}
        </div>
      )}

      {p.tab === "preview" ? (
        <div className="mx-auto flex w-full max-w-3xl flex-col gap-4">
          <p className="rounded-xl bg-subtle px-4 py-3 text-sm text-muted">
            This is how it will look on the public site, with your current edits. Nothing is saved until you press Save.
          </p>
          {p.preview}
        </div>
      ) : (
        <div className="mx-auto flex w-full max-w-3xl flex-col gap-6">{p.edit}</div>
      )}

      <div className="sticky bottom-0 -mx-4 flex flex-wrap items-center justify-between gap-3 border-t border-line bg-page/95 px-4 py-3 backdrop-blur md:-mx-8 md:px-8">
        <p role="status" className="font-heading text-[0.9375rem] font-semibold text-muted">
          {p.dirty ? "Unsaved changes" : p.isNew ? p.newLabel : "All changes saved"}
        </p>
        <div className="flex items-center gap-3">
          <Link href={p.backHref} className="inline-flex min-h-12 items-center rounded-full px-5 font-heading font-semibold text-link hover:bg-subtle">
            Cancel
          </Link>
          <Button type="submit" arrow={false}>
            {p.submitLabel}
          </Button>
        </div>
      </div>

      <ConfirmDialog open={p.guard.pendingLeave} title="Leave without saving?" confirmLabel="Leave" destructive onConfirm={p.guard.leave} onCancel={p.guard.stay}>
        Your edits to {p.leaveName} haven&rsquo;t been saved and will be lost.
      </ConfirmDialog>
    </form>
  );
}
