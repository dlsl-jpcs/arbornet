"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { TraitForm } from "@/components/describe/TraitForm";
import { SpeciesDetailView } from "@/components/species-detail/SpeciesDetailView";
import { Button } from "@/components/ui/Button";
import { SegmentedSwitch } from "@/components/ui/SegmentedSwitch";
import { setTraitValue } from "@/data/describe-query";
import { GALLERY, SECTIONS, toDetail } from "@/data/species-sections";
import { RANK_KEYS, rankLabel } from "@/data/taxonomy";
import type { AdminSeed, AdminSpecies, Endemicity, IucnStatus, Kind } from "@/data/types";
import { saveSpecies, useAdminData } from "@/lib/admin/api";
import { deleteFile } from "@/lib/admin/files";
import { ENDEMICITY, IUCN_STATUSES } from "@/lib/admin/options";
import { useFileUrls } from "@/lib/admin/useFileUrl";
import { useUnsavedGuard } from "@/lib/admin/useUnsavedGuard";
import { slugify, validateSpecies, type Errors } from "@/lib/admin/validate";
import { ConfirmDialog } from "./ConfirmDialog";
import { Field, FormSection, LoadingState, inputClass } from "./fields";
import { ImageDrop } from "./ImageDrop";
import { useToast } from "./Toaster";

const KIND_OPTIONS = [
  { value: "plants", label: "Plants", icon: "leaf" },
  { value: "animals", label: "Animals", icon: "paw" },
] as const;

const blank = (): AdminSpecies => ({
  slug: "",
  commonName: "",
  scientificName: "",
  kind: "plants",
  taxonomy: { top: "", class: "", order: "", family: "", genus: "" },
  photoAspect: 4 / 3,
  iucn: "Not Evaluated",
  endemicity: "Native",
  traits: {},
  notes: {},
  text: {},
  photos: { parts: {} },
  updatedAt: "",
});

/** Trims text and drops empty note/text entries before saving. */
function clean(s: AdminSpecies): AdminSpecies {
  const prune = (o: Record<string, string>) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, v.trim()]).filter(([, v]) => v));
  const text = Object.fromEntries(Object.entries(s.text).map(([k, v]) => [k, prune(v)]).filter(([, v]) => Object.keys(v as object).length));
  return {
    ...s,
    slug: s.slug.trim(),
    commonName: s.commonName.trim(),
    scientificName: s.scientificName.trim(),
    localName: s.localName?.trim() || undefined,
    taxonomy: Object.fromEntries(RANK_KEYS.map((r) => [r, s.taxonomy[r].trim()])) as AdminSpecies["taxonomy"],
    notes: prune(s.notes),
    text: text as AdminSpecies["text"],
    model: s.model?.trim() || undefined,
  };
}

const fileIdsOf = (s: AdminSpecies) => [s.photos.main, ...Object.values(s.photos.parts)].filter((id): id is string => Boolean(id));

export function SpeciesEditor({ slug }: { slug?: string }) {
  const { ready, data } = useAdminData();
  if (!ready || !data) return <LoadingState label="Loading species" />;
  const existing = slug ? data.species.find((s) => s.slug === slug) : undefined;
  if (slug && !existing) {
    return (
      <div className="flex flex-col items-start gap-4 rounded-[20px] border border-line bg-card p-8">
        <p className="font-heading text-h3 font-semibold">Species not found</p>
        <p className="text-muted">There&rsquo;s no species with the address &ldquo;{slug}&rdquo;. It may have been deleted.</p>
        <Button href="/admin/species" variant="secondary" arrow={false}>
          Back to species
        </Button>
      </div>
    );
  }
  return <EditorForm key={slug ?? "new"} initial={existing ?? blank()} original={existing} data={data} />;
}

function EditorForm({ initial, original, data }: { initial: AdminSpecies; original?: AdminSpecies; data: AdminSeed }) {
  const router = useRouter();
  const toast = useToast();
  const [draft, setDraft] = useState<AdminSpecies>(initial);
  const [slugTouched, setSlugTouched] = useState(Boolean(original));
  const [tab, setTab] = useState<"edit" | "preview">("edit");
  const [errors, setErrors] = useState<Errors>({});
  const [formError, setFormError] = useState<string>();
  const [attempt, setAttempt] = useState(0);
  const [saved, setSaved] = useState(false);
  const summary = useRef<HTMLDivElement>(null);
  const sessionFiles = useRef(new Set<string>());
  const savedRef = useRef(false);

  const dirty = !saved && JSON.stringify(draft) !== JSON.stringify(initial);
  const guard = useUnsavedGuard(dirty);

  // Photos uploaded in this session but never saved are removed when the form is abandoned.
  useEffect(() => {
    const files = sessionFiles.current;
    return () => {
      if (!savedRef.current) files.forEach((id) => void deleteFile(id));
    };
  }, []);

  useEffect(() => {
    if (attempt > 0) summary.current?.focus();
  }, [attempt]);

  const { kind } = draft;
  const set = <K extends keyof AdminSpecies>(key: K, value: AdminSpecies[K]) => setDraft((d) => ({ ...d, [key]: value }));

  function setKind(next: Kind) {
    setDraft((d) => ({
      ...d,
      kind: next,
      taxonomy: blank().taxonomy,
      traits: {},
      notes: {},
      text: {},
      photos: { main: d.photos.main, parts: {} },
    }));
  }

  const suggestions = useMemo(() => {
    const out = {} as Record<(typeof RANK_KEYS)[number], string[]>;
    for (const rank of RANK_KEYS) {
      out[rank] = [...new Set(data.species.filter((s) => s.kind === kind).map((s) => s.taxonomy[rank]))].sort();
    }
    return out;
  }, [data.species, kind]);

  const urls = useFileUrls(fileIdsOf(draft));
  const detail = useMemo(() => toDetail(draft, data.schema, urls), [draft, data.schema, urls]);

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    setFormError(undefined);
    const record = clean(draft);
    const errs = validateSpecies(record, data.species.filter((s) => s.slug !== original?.slug));
    setErrors(errs);
    if (Object.keys(errs).length > 0) {
      setTab("edit");
      setAttempt((n) => n + 1);
      return;
    }
    const result = saveSpecies(record, original?.slug);
    if (!result.ok) {
      setFormError(result.error);
      setAttempt((n) => n + 1);
      return;
    }
    savedRef.current = true;
    const kept = new Set(fileIdsOf(record));
    sessionFiles.current.forEach((id) => !kept.has(id) && void deleteFile(id));
    setSaved(true);
    toast(`${record.commonName} saved.`);
    router.push("/admin/species");
  }

  const errorList = Object.values(errors);
  const err = (key: string) => errors[key];

  return (
    <form noValidate onSubmit={onSubmit} className="flex flex-col gap-6">
      <div role="group" aria-label="Edit or preview" className="inline-flex w-fit gap-1 rounded-full bg-subtle p-1">
        {(["edit", "preview"] as const).map((t) => (
          <button
            key={t}
            type="button"
            aria-pressed={tab === t}
            onClick={() => setTab(t)}
            className={`min-h-11 rounded-full px-6 font-heading font-semibold ${tab === t ? "bg-action text-on-dark" : "text-primary hover:bg-card/60"}`}
          >
            {t === "edit" ? "Edit" : "Preview"}
          </button>
        ))}
      </div>

      {(errorList.length > 0 || formError) && tab === "edit" && (
        <div
          ref={summary}
          tabIndex={-1}
          role="alert"
          className="mx-auto w-full max-w-3xl rounded-[20px] border-[1.5px] border-[#9a3b2a] bg-card p-5 outline-none"
        >
          <p className="font-heading font-bold text-[#9a3b2a]">
            {formError ?? `Fix ${errorList.length} ${errorList.length === 1 ? "thing" : "things"} before saving:`}
          </p>
          {!formError && (
            <ul className="mt-2 list-disc pl-5 text-sm">
              {errorList.map((m, i) => (
                <li key={i}>{m}</li>
              ))}
            </ul>
          )}
        </div>
      )}

      {tab === "preview" ? (
        <div className="flex flex-col gap-4">
          <p className="rounded-xl bg-subtle px-4 py-3 text-sm text-muted">
            This is how the public species page will look with your current edits. Nothing is saved until you press Save.
          </p>
          <div className="rounded-[20px] border border-line bg-page p-5 md:p-8">
            <SpeciesDetailView key={draft.kind} species={draft} detail={detail} />
          </div>
        </div>
      ) : (
        <div className="mx-auto flex w-full max-w-3xl flex-col gap-6">
          <FormSection title="Basics">
            {original ? (
              <p className="text-sm text-muted">
                Kind: <span className="font-heading font-semibold text-primary">{kind === "plants" ? "Plant" : "Animal"}</span> (can&rsquo;t be changed once a species exists)
              </p>
            ) : (
              <div className="flex flex-col gap-1.5">
                <span className="font-heading text-[0.9375rem] font-semibold">Kind</span>
                <SegmentedSwitch label="Plant or animal" options={KIND_OPTIONS} value={kind} onChange={setKind} />
              </div>
            )}
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Common name" required error={err("commonName")}>
                {(c) => (
                  <input
                    {...c}
                    className={inputClass}
                    value={draft.commonName}
                    onChange={(e) => {
                      const commonName = e.target.value;
                      setDraft((d) => ({ ...d, commonName, slug: slugTouched ? d.slug : slugify(commonName) }));
                    }}
                  />
                )}
              </Field>
              <Field label="Scientific name" required error={err("scientificName")}>
                {(c) => <input {...c} className={`${inputClass} italic`} value={draft.scientificName} onChange={(e) => set("scientificName", e.target.value)} />}
              </Field>
              <Field label="Local name" hint="Optional, e.g. the Filipino name shown in brackets.">
                {(c) => <input {...c} className={inputClass} value={draft.localName ?? ""} onChange={(e) => set("localName", e.target.value)} />}
              </Field>
              <Field label="Web address name (slug)" required error={err("slug")} hint={`Page address: /species/${draft.slug || "…"}`}>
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
            </div>
          </FormSection>

          <FormSection title="Classification" description="Start typing to pick an existing group, or enter a new one.">
            <div className="grid gap-5 sm:grid-cols-2">
              {RANK_KEYS.map((rank) => (
                <Field key={`${kind}-${rank}`} label={rankLabel(kind, rank)} required error={err(`taxonomy.${rank}`)}>
                  {(c) => (
                    <>
                      <input
                        {...c}
                        list={`${c.id}-list`}
                        className={inputClass}
                        value={draft.taxonomy[rank]}
                        onChange={(e) => setDraft((d) => ({ ...d, taxonomy: { ...d.taxonomy, [rank]: e.target.value } }))}
                      />
                      <datalist id={`${c.id}-list`}>
                        {suggestions[rank].map((v) => (
                          <option key={v} value={v} />
                        ))}
                      </datalist>
                    </>
                  )}
                </Field>
              ))}
            </div>
          </FormSection>

          <FormSection title="Status">
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="IUCN status">
                {(c) => (
                  <select {...c} className={inputClass} value={draft.iucn} onChange={(e) => set("iucn", e.target.value as IucnStatus)}>
                    {IUCN_STATUSES.map((s) => (
                      <option key={s}>{s}</option>
                    ))}
                  </select>
                )}
              </Field>
              <Field label="Endemicity">
                {(c) => (
                  <select {...c} className={inputClass} value={draft.endemicity} onChange={(e) => set("endemicity", e.target.value as Endemicity)}>
                    {ENDEMICITY.map((s) => (
                      <option key={s}>{s}</option>
                    ))}
                  </select>
                )}
              </Field>
            </div>
          </FormSection>

          <FormSection title="Photos" description="JPG, PNG or WebP. Photos are resized to keep the site fast.">
            <div className="grid gap-5 sm:grid-cols-2">
              <ImageDrop
                label="Main photo"
                fileId={draft.photos.main}
                onUploaded={(id) => sessionFiles.current.add(id)}
                onChange={(id) => setDraft((d) => ({ ...d, photos: { ...d.photos, main: id } }))}
              />
            </div>
            <div className="grid grid-cols-2 gap-5 sm:grid-cols-3">
              {GALLERY[kind].map((label) => (
                <ImageDrop
                  key={`${kind}-${label}`}
                  label={`${label} close-up`}
                  shape="aspect-square"
                  compact
                  fileId={draft.photos.parts[label]}
                  onUploaded={(id) => sessionFiles.current.add(id)}
                  onChange={(id) =>
                    setDraft((d) => {
                      const parts = { ...d.photos.parts };
                      if (id) parts[label] = id;
                      else delete parts[label];
                      return { ...d, photos: { ...d.photos, parts } };
                    })
                  }
                />
              ))}
            </div>
          </FormSection>

          <FormSection title="Traits" description="These feed both this species' page and the “search by description” results.">
            <TraitForm compact groups={data.schema[kind]} values={draft.traits} onChange={(k, v) => set("traits", setTraitValue(draft.traits, k, v))} />
          </FormSection>

          <FormSection title="Notes and details" description="Extra text shown in each section of the species page.">
            <div className="flex flex-col gap-6">
              {SECTIONS[kind].map(({ title, labels }) => (
                <div key={`${kind}-${title}`} className="flex flex-col gap-3">
                  <h3 className="font-heading text-lg font-bold">{title}</h3>
                  {labels && (
                    <div className="grid gap-4 sm:grid-cols-2">
                      {labels.map((label) => (
                        <Field key={label} label={label}>
                          {(c) => (
                            <input
                              {...c}
                              className={inputClass}
                              value={draft.text[title]?.[label] ?? ""}
                              onChange={(e) => setDraft((d) => ({ ...d, text: { ...d.text, [title]: { ...d.text[title], [label]: e.target.value } } }))}
                            />
                          )}
                        </Field>
                      ))}
                    </div>
                  )}
                  <Field label={`Additional note (${title.toLowerCase()})`}>
                    {(c) => (
                      <textarea
                        {...c}
                        rows={3}
                        className={`${inputClass} py-3`}
                        value={draft.notes[title] ?? ""}
                        onChange={(e) => setDraft((d) => ({ ...d, notes: { ...d.notes, [title]: e.target.value } }))}
                      />
                    )}
                  </Field>
                </div>
              ))}
            </div>
          </FormSection>

          <FormSection title="3D model" description="Optional. Paste a link to a .glb file. Narra, Almaciga, Molave, White lauan and Banaba already have a built-in schematic tree; uploaded .glb files aren't displayed yet, so this only switches the page's 3D button on.">
            <Field label="Model address" error={err("model")}>
              {(c) => <input {...c} className={inputClass} placeholder="/models/narra.glb" value={draft.model ?? ""} onChange={(e) => set("model", e.target.value)} />}
            </Field>
          </FormSection>
        </div>
      )}

      <div className="sticky bottom-0 -mx-4 flex flex-wrap items-center justify-between gap-3 border-t border-line bg-page/95 px-4 py-3 backdrop-blur md:-mx-8 md:px-8">
        <p role="status" className="font-heading text-[0.9375rem] font-semibold text-muted">
          {dirty ? "Unsaved changes" : original ? "All changes saved" : "New species"}
        </p>
        <div className="flex items-center gap-3">
          <Link href="/admin/species" className="inline-flex min-h-12 items-center rounded-full px-5 font-heading font-semibold text-link hover:bg-subtle">
            Cancel
          </Link>
          <Button type="submit" arrow={false}>
            {original ? "Save changes" : "Save species"}
          </Button>
        </div>
      </div>

      <ConfirmDialog open={guard.pendingLeave} title="Leave without saving?" confirmLabel="Leave" destructive onConfirm={guard.leave} onCancel={guard.stay}>
        Your edits to {draft.commonName.trim() || "this species"} haven&rsquo;t been saved and will be lost.
      </ConfirmDialog>
    </form>
  );
}
