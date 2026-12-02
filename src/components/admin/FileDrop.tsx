"use client";

import { useId, useRef, useState } from "react";
import { Icon } from "@/components/ui/Icon";
import { putFile } from "@/lib/admin/files";
import { checkPdf } from "@/lib/admin/image";

type Props = {
  label: string;
  fileId?: string;
  fileName?: string;
  onChange: (file: { id: string; name: string } | undefined) => void;
  onUploaded?: (id: string) => void;
  hint?: string;
};

/** Pick a PDF. It's checked (type and size) and stored before `onChange` fires. */
export function FileDrop({ label, fileId, fileName, onChange, onUploaded, hint }: Props) {
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();

  async function handle(file: File | undefined) {
    if (!file) return;
    setError(undefined);
    const checked = checkPdf(file);
    if (!checked.ok) {
      setError(checked.error);
      return;
    }
    setBusy(true);
    const stored = await putFile(file);
    setBusy(false);
    if (!stored.ok) {
      setError(stored.error);
      return;
    }
    onUploaded?.(stored.value);
    onChange({ id: stored.value, name: file.name });
  }

  return (
    <div className="flex flex-col gap-2">
      <span id={`${id}-l`} className="font-heading text-[0.9375rem] font-semibold">
        {label}
      </span>
      <div className="flex flex-wrap items-center gap-3 rounded-xl border-[1.5px] border-dashed border-field-line bg-subtle p-4">
        <Icon name="download" size={22} className="shrink-0 text-muted" />
        <span className="min-w-0 flex-1 truncate text-sm">{fileId ? (fileName ?? "PDF uploaded") : "No PDF uploaded"}</span>
        <input
          ref={input}
          type="file"
          accept="application/pdf"
          aria-labelledby={`${id}-l`}
          className="sr-only"
          onChange={(e) => {
            void handle(e.target.files?.[0]);
            e.target.value = "";
          }}
        />
        <button
          type="button"
          disabled={busy}
          onClick={() => input.current?.click()}
          className="min-h-10 rounded-full border-[1.5px] border-action px-4 font-heading text-sm font-semibold text-accent hover:bg-action/10 disabled:opacity-60"
        >
          {busy ? "Uploading…" : fileId ? "Replace" : "Choose PDF"}
        </button>
        {fileId && (
          <button type="button" onClick={() => onChange(undefined)} className="min-h-10 rounded-full px-3 font-heading text-sm font-semibold text-[#9a3b2a] hover:bg-subtle">
            Remove
          </button>
        )}
      </div>
      {hint && !error && <p className="text-sm text-muted">{hint}</p>}
      {error && (
        <p role="alert" className="font-heading text-sm font-semibold text-[#9a3b2a]">
          {error}
        </p>
      )}
    </div>
  );
}
