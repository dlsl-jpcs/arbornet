"use client";

import { useId, type ReactNode } from "react";

export const inputClass =
  "min-h-12 w-full rounded-xl border border-field-line bg-card px-4 py-2 font-heading text-base text-primary placeholder:text-muted aria-[invalid=true]:border-[#9a3b2a] disabled:bg-subtle disabled:text-muted";

type ControlProps = { id: string; "aria-describedby"?: string; "aria-invalid"?: true };

type FieldProps = {
  label: string;
  hint?: string;
  error?: string;
  required?: boolean;
  className?: string;
  /** Render the control with the id / aria wiring spread onto it. */
  children: (control: ControlProps) => ReactNode;
};

/** Label + control + hint + error, wired together for screen readers. */
export function Field({ label, hint, error, required, className = "", children }: FieldProps) {
  const id = useId();
  const describedBy = [hint ? `${id}-hint` : "", error ? `${id}-err` : ""].filter(Boolean).join(" ") || undefined;
  return (
    <div className={`flex min-w-0 flex-col gap-1.5 ${className}`}>
      <label htmlFor={id} className="font-heading text-[0.9375rem] font-semibold text-primary">
        {label}
        {required && <span aria-hidden="true" className="text-[#9a3b2a]"> *</span>}
      </label>
      {children({ id, "aria-describedby": describedBy, "aria-invalid": error ? true : undefined })}
      {hint && (
        <p id={`${id}-hint`} className="text-sm text-muted">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-err`} className="font-heading text-sm font-semibold text-[#9a3b2a]">
          {error}
        </p>
      )}
    </div>
  );
}

/** A titled group of fields, as a labelled <fieldset>-like section. */
export function FormSection({ title, description, children }: { title: string; description?: string; children: ReactNode }) {
  const id = useId();
  return (
    <section aria-labelledby={id} className="flex flex-col gap-5 rounded-[20px] border border-line bg-card p-5 md:p-6">
      <div className="flex flex-col gap-1">
        <h2 id={id} className="font-heading text-h3 font-bold leading-tight">
          {title}
        </h2>
        {description && <p className="text-sm text-muted">{description}</p>}
      </div>
      {children}
    </section>
  );
}

export function PageHeader({ title, description, actions }: { title: string; description?: string; actions?: ReactNode }) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-4 pb-6">
      <div className="flex flex-col gap-1.5">
        <h1 className="font-heading text-h2 font-bold leading-tight">{title}</h1>
        {description && <p className="max-w-2xl text-muted">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-3">{actions}</div>}
    </header>
  );
}

/** Shown while the browser-only store loads: distinct from "nothing here yet". */
export function LoadingState({ label = "Loading" }: { label?: string }) {
  return (
    <div aria-busy="true" aria-label={label} className="flex flex-col gap-3">
      {[0, 1, 2, 3].map((i) => (
        <div key={i} className="h-20 animate-pulse rounded-[20px] bg-subtle" />
      ))}
    </div>
  );
}
