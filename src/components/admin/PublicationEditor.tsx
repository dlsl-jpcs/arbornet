"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState, type FormEvent } from "react";
import { PublicationRow } from "@/components/publications/PublicationRow";
import { DownloadCard } from "@/components/publications/DownloadCard";
import { Button } from "@/components/ui/Button";
import type { AdminSeed, Publication } from "@/data/types";
import { savePublication, useAdminData } from "@/lib/admin/api";
import { useSessionFiles } from "@/lib/admin/useSessionFiles";
import { useUnsavedGuard } from "@/lib/admin/useUnsavedGuard";
import { slugify, validatePublication, type Errors } from "@/lib/admin/validate";
import { EditorFrame } from "./EditorFrame";
import { Field, FormSection, LoadingState, inputClass } from "./fields";
import { FileDrop } from "./FileDrop";
import { useToast } from "./Toaster";

type Draft = {
  title: string;
  slug: string;
  type: string;
  year: string;
  authorsText: string;
  abstractText: string;
  fact: string;
  url: string;
  pdfFileId?: string;
  pdfName?: string;
};

const lines = (text: string) => text.split("\n").map((l) => l.trim()).filter(Boolean);
const paragraphs = (text: string) => text.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);

function toDraft(p?: Publication): Draft {
  return {
    title: p?.title ?? "",
    slug: p?.slug ?? "",
    type: p?.type ?? "",
    year: String(p?.year ?? new Date().getFullYear()),
    authorsText: p?.authors.join("\n") ?? "",
    abstractText: p?.abstract.join("\n\n") ?? "",
    fact: p?.fact ?? "",
    url: p?.url ?? "",
    pdfFileId: p?.pdfFileId,
    pdfName: p?.pdfName,
  };
}

function toPublication(d: Draft): Publication {
  return {
    slug: d.slug.trim(),
    title: d.title.trim(),
    type: d.type.trim(),
    year: Number(d.year),
    authors: lines(d.authorsText),
    abstract: paragraphs(d.abstractText),
    fact: d.fact.trim(),
    url: d.url.trim() || undefined,
    pdfFileId: d.pdfFileId,
    pdfName: d.pdfFileId ? d.pdfName : undefined,
  };
}

export function PublicationEditor({ slug }: { slug?: string }) {
  const { ready, data } = useAdminData();
  if (!ready || !data) return <LoadingState label="Loading publication" />;
  const existing = slug ? data.publications.find((p) => p.slug === slug) : undefined;
  if (slug && !existing) {
    return (
      <div className="flex flex-col items-start gap-4 rounded-[20px] border border-line bg-card p-8">
        <p className="font-heading text-h3 font-semibold">Publication not found</p>
        <p className="text-muted">There&rsquo;s no publication with the address &ldquo;{slug}&rdquo;. It may have been deleted.</p>
        <Button href="/admin/publications" variant="secondary" arrow={false}>
          Back to publications
        </Button>
      </div>
    );
  }
  return <Form key={slug ?? "new"} original={existing} data={data} />;
}

function Form({ original, data }: { original?: Publication; data: AdminSeed }) {
  const router = useRouter();
  const toast = useToast();
  const files = useSessionFiles();
  const initial = useMemo(() => toDraft(original), [original]);
  const [draft, setDraft] = useState<Draft>(initial);
  const [slugTouched, setSlugTouched] = useState(Boolean(original));
  const [tab, setTab] = useState<"edit" | "preview">("edit");
  const [errors, setErrors] = useState<Errors>({});
  const [formError, setFormError] = useState<string>();
  const [attempt, setAttempt] = useState(0);
  const [saved, setSaved] = useState(false);

  const dirty = !saved && JSON.stringify(draft) !== JSON.stringify(initial);
  const guard = useUnsavedGuard(dirty);
  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => setDraft((d) => ({ ...d, [k]: v }));
  const err = (k: string) => errors[k];
  const types = useMemo(() => [...new Set(data.publications.map((p) => p.type))].sort(), [data.publications]);

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    setFormError(undefined);
    const pub = toPublication(draft);
    const errs = validatePublication(pub, data.publications.filter((p) => p.slug !== original?.slug));
    setErrors(errs);
    if (Object.keys(errs).length > 0) {
      setTab("edit");
      setAttempt((n) => n + 1);
      return;
    }
    const result = savePublication(pub, original?.slug);
    if (!result.ok) {
      setFormError(result.error);
      setAttempt((n) => n + 1);
      return;
    }
    files.markSaved([pub.pdfFileId]);
    setSaved(true);
    toast(`“${pub.title}” saved.`);
    router.push("/admin/publications");
  }

  const preview = toPublication(draft);

  return (
    <EditorFrame
      tab={tab}
      onTab={setTab}
      errors={Object.values(errors)}
      formError={formError}
      attempt={attempt}
      dirty={dirty}
      isNew={!original}
      newLabel="New publication"
      backHref="/admin/publications"
      submitLabel={original ? "Save changes" : "Save publication"}
      guard={guard}
      leaveName={draft.title.trim() || "this publication"}
      onSubmit={onSubmit}
      edit={
        <>
          <FormSection title="Publication">
            <Field label="Title" required error={err("title")}>
              {(c) => (
                <input
                  {...c}
                  className={inputClass}
                  value={draft.title}
                  onChange={(e) => {
                    const title = e.target.value;
                    setDraft((d) => ({ ...d, title, slug: slugTouched ? d.slug : slugify(title) }));
                  }}
                />
              )}
            </Field>
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Type" required error={err("type")} hint="Pick one or type a new one, e.g. Thesis.">
                {(c) => (
                  <>
                    <input {...c} list={`${c.id}-types`} className={inputClass} value={draft.type} onChange={(e) => set("type", e.target.value)} />
                    <datalist id={`${c.id}-types`}>
                      {types.map((t) => (
                        <option key={t} value={t} />
                      ))}
                    </datalist>
                  </>
                )}
              </Field>
              <Field label="Year" required error={err("year")}>
                {(c) => <input {...c} type="number" inputMode="numeric" className={inputClass} value={draft.year} onChange={(e) => set("year", e.target.value)} />}
              </Field>
            </div>
            <Field label="Web address name (slug)" required error={err("slug")} hint={`Page address: /publications/${draft.slug || "…"}`}>
              {(c) => (
                <input
                  {...c}
                  className={inputClass}
                  value={draft.slug}
                  onChange={(e) => {
                    setSlugTouched(true);
                    set("slug", e.target.value);
                  }}
                />
              )}
            </Field>
            <Field label="Authors" required error={err("authors")} hint="One author per line.">
              {(c) => <textarea {...c} rows={3} className={`${inputClass} py-3`} value={draft.authorsText} onChange={(e) => set("authorsText", e.target.value)} />}
            </Field>
            <Field label="Abstract" required error={err("abstract")} hint="Leave a blank line between paragraphs.">
              {(c) => <textarea {...c} rows={8} className={`${inputClass} py-3`} value={draft.abstractText} onChange={(e) => set("abstractText", e.target.value)} />}
            </Field>
            <Field label="One-line takeaway" required error={err("fact")} hint="Shown as a “did you know” fact on the posts page.">
              {(c) => <input {...c} className={inputClass} value={draft.fact} onChange={(e) => set("fact", e.target.value)} />}
            </Field>
          </FormSection>

          <FormSection title="Full text" description="Optional. Upload a PDF people can download, and/or link to it elsewhere.">
            <FileDrop
              label="PDF"
              fileId={draft.pdfFileId}
              fileName={draft.pdfName}
              onUploaded={files.track}
              onChange={(f) => setDraft((d) => ({ ...d, pdfFileId: f?.id, pdfName: f?.name }))}
              hint="PDF only, up to 10 MB."
            />
            <Field label="Link to read online" error={err("url")}>
              {(c) => <input {...c} type="url" placeholder="https://" className={inputClass} value={draft.url} onChange={(e) => set("url", e.target.value)} />}
            </Field>
          </FormSection>
        </>
      }
      preview={
        <>
          <p className="eyebrow text-accent">In the publications list</p>
          <div inert>
            <PublicationRow publication={preview} />
          </div>
          <p className="eyebrow pt-2 text-accent">Full page</p>
          <article className="flex flex-col gap-4 rounded-[20px] border border-line bg-page p-5 md:p-8">
            <p className="text-sm text-muted">
              {preview.type || "Type"} · {preview.year}
            </p>
            <h2 className="font-heading text-h2 font-bold leading-[1.15]">{preview.title || "Untitled publication"}</h2>
            <p className="text-muted">{preview.authors.join(", ")}</p>
            {preview.abstract.map((para, i) => (
              <p key={i} className="text-lead leading-[1.7]">
                {para}
              </p>
            ))}
            <DownloadCard pdf={preview.pdfFileId ? `/${preview.pdfName ?? "paper.pdf"}` : undefined} title={preview.title} />
          </article>
        </>
      }
    />
  );
}
