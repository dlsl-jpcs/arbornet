"use client";

import { useId, useRef, useState, type DragEvent } from "react";
import { Icon } from "@/components/ui/Icon";
import { putFile } from "@/lib/admin/files";
import { prepareImage } from "@/lib/admin/image";
import { useFileUrl } from "@/lib/admin/useFileUrl";

type Props = {
  label: string;
  fileId?: string;
  /** Called with the new file id, or undefined when the photo is removed. */
  onChange: (id: string | undefined) => void;
  /** Called with every id this field creates, so an abandoned form can clean its uploads up. */
  onUploaded?: (id: string) => void;
  hint?: string;
  /** Preview box shape, e.g. "aspect-[4/3]". */
  shape?: string;
  compact?: boolean;
};

/** Pick or drop a photo. It is checked, downscaled and stored before `onChange` fires. */
export function ImageDrop({ label, fileId, onChange, onUploaded, hint, shape = "aspect-[4/3]", compact }: Props) {
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const url = useFileUrl(fileId);
  const [busy, setBusy] = useState(false);
  const [over, setOver] = useState(false);
  const [error, setError] = useState<string>();

  async function handle(file: File | undefined) {
    if (!file) return;
    setError(undefined);
    setBusy(true);
    const prepared = await prepareImage(file);
    if (!prepared.ok) {
      setBusy(false);
      setError(prepared.error);
      return;
    }
    const stored = await putFile(prepared.value);
    setBusy(false);
    if (!stored.ok) {
      setError(stored.error);
      return;
    }
    onUploaded?.(stored.value);
    onChange(stored.value);
  }

  function onDrop(e: DragEvent) {
    e.preventDefault();
    setOver(false);
    void handle(e.dataTransfer.files[0]);
  }

  return (
    <div className="flex min-w-0 flex-col gap-2">
      <span id={`${id}-l`} className="font-heading text-[0.9375rem] font-semibold">
        {label}
      </span>
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={onDrop}
        className={`relative grid ${shape} place-items-center overflow-hidden rounded-xl border-[1.5px] border-dashed ${
          over ? "border-action bg-action/10" : "border-field-line bg-subtle"
        }`}
      >
        {url ? (
          // eslint-disable-next-line @next/next/no-img-element -- blob: URL from the demo store
          <img src={url} alt={`${label} preview`} className="absolute inset-0 size-full object-cover" />
        ) : (
          <div className="flex flex-col items-center gap-1 px-3 text-center text-muted">
            <Icon name="upload" size={compact ? 20 : 26} />
            {!compact && <span className="text-sm">Drop a photo here</span>}
          </div>
        )}
        {busy && <div className="absolute inset-0 grid place-items-center bg-page/70 font-heading text-sm font-semibold">Processing…</div>}
      </div>
      <div className="flex flex-wrap gap-2">
        <input
          ref={input}
          type="file"
          accept="image/*"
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
          {fileId ? "Replace" : "Choose photo"}
        </button>
        {fileId && (
          <button
            type="button"
            onClick={() => onChange(undefined)}
            className="min-h-10 rounded-full px-3 font-heading text-sm font-semibold text-[#9a3b2a] hover:bg-subtle"
          >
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
