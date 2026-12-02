"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { SearchField } from "@/components/species/SearchField";
import { TagFilter } from "@/components/ui/TagFilter";
import { formatPostDate } from "@/data/format";
import type { AdminSpecies } from "@/data/types";
import { deleteSpecies, useAdminData } from "@/lib/admin/api";
import { traitCompleteness } from "@/lib/admin/stats";
import { useFileUrl } from "@/lib/admin/useFileUrl";
import { ConfirmDialog } from "./ConfirmDialog";
import { LoadingState } from "./fields";
import { useToast } from "./Toaster";

const PAGE = 30;
const KIND_TAGS = ["Plants", "Animals"];

function Thumb({ species }: { species: AdminSpecies }) {
  const url = useFileUrl(species.photos.main);
  return url ? (
    // eslint-disable-next-line @next/next/no-img-element -- blob: URL from the demo store
    <img src={url} alt="" className="size-16 shrink-0 rounded-xl object-cover" />
  ) : (
    <div
      aria-hidden="true"
      className={`grid size-16 shrink-0 place-items-center rounded-xl ${species.kind === "plants" ? "bg-ph-plant" : "bg-ph-animal"}`}
    >
      <Icon name={species.kind === "plants" ? "leaf" : "paw"} size={24} className="text-primary opacity-45" />
    </div>
  );
}

export function SpeciesAdminList() {
  const { ready, data } = useAdminData();
  const toast = useToast();
  const [query, setQuery] = useState("");
  const [kindTag, setKindTag] = useState<string | null>(null);
  const [shown, setShown] = useState(PAGE);
  const [pendingDelete, setPendingDelete] = useState<AdminSpecies | null>(null);

  const filtered = useMemo(() => {
    if (!data) return [];
    const q = query.trim().toLowerCase();
    return data.species
      .filter((s) => (kindTag ? s.kind === kindTag.toLowerCase() : true))
      .filter((s) => !q || `${s.commonName} ${s.scientificName} ${s.localName ?? ""} ${s.taxonomy.family}`.toLowerCase().includes(q))
      .sort((a, b) => a.commonName.localeCompare(b.commonName));
  }, [data, query, kindTag]);

  if (!ready || !data) return <LoadingState label="Loading species" />;

  function confirmDelete() {
    if (!pendingDelete) return;
    const name = pendingDelete.commonName;
    const result = deleteSpecies(pendingDelete.slug);
    setPendingDelete(null);
    if (result.ok) toast(`${name} deleted.`);
    else toast(result.error, "error");
  }

  const visible = filtered.slice(0, shown);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end gap-x-6 gap-y-4">
        <div className="min-w-[240px] flex-1">
          <SearchField
            value={query}
            onChange={(v) => {
              setQuery(v);
              setShown(PAGE);
            }}
            onClear={() => setQuery("")}
          />
        </div>
        <TagFilter
          label="Filter by kind"
          tags={KIND_TAGS}
          value={kindTag}
          onChange={(t) => {
            setKindTag(t);
            setShown(PAGE);
          }}
        />
      </div>

      <p role="status" className="font-heading text-[0.9375rem] font-semibold text-muted">
        {filtered.length} {filtered.length === 1 ? "species" : "species"}
        {data.species.length !== filtered.length && ` of ${data.species.length}`}
      </p>

      {data.species.length === 0 ? (
        <div className="flex flex-col items-start gap-4 rounded-[20px] border border-line bg-card p-8">
          <p className="font-heading text-h3 font-semibold">No species yet</p>
          <p className="text-muted">Add the first species to get started.</p>
          <Button href="/admin/species/new">Add species</Button>
        </div>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-start gap-4 rounded-[20px] border border-line bg-card p-8">
          <p className="font-heading text-h3 font-semibold">No species match</p>
          <p className="text-muted">Try a different name, or clear the filters.</p>
          <Button
            variant="secondary"
            arrow={false}
            onClick={() => {
              setQuery("");
              setKindTag(null);
            }}
          >
            Clear filters
          </Button>
        </div>
      ) : (
        <ul aria-label="Species" className="flex flex-col gap-3">
          {visible.map((s) => {
            const { done, total } = traitCompleteness(s, data.schema);
            return (
              <li key={s.slug} className="flex items-center gap-4 rounded-[20px] border border-line bg-card p-3 md:p-4">
                <Thumb species={s} />
                <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <span className="truncate font-heading text-lg font-semibold leading-snug">{s.commonName}</span>
                  <i className="truncate text-[0.9375rem] text-muted">{s.scientificName}</i>
                  <span className="truncate text-sm text-muted">
                    {s.kind === "plants" ? "Plant" : "Animal"} · {s.taxonomy.family}
                  </span>
                </div>
                <div className="hidden w-40 shrink-0 flex-col gap-1.5 md:flex">
                  <span className="text-sm text-muted">
                    Traits {done} of {total}
                  </span>
                  <div aria-hidden="true" className="h-1.5 overflow-hidden rounded-full bg-subtle">
                    <div className="h-full rounded-full bg-action" style={{ width: `${total ? (done / total) * 100 : 0}%` }} />
                  </div>
                </div>
                <span className="hidden w-28 shrink-0 text-sm text-muted lg:block">{formatPostDate(s.updatedAt)}</span>
                <div className="flex shrink-0 items-center gap-1">
                  <Link
                    href={`/admin/species/${s.slug}`}
                    aria-label={`Edit ${s.commonName}`}
                    className="inline-flex min-h-11 items-center gap-2 rounded-full px-3 font-heading text-[0.9375rem] font-semibold text-link hover:bg-subtle"
                  >
                    <Icon name="pencil" size={18} />
                    <span className="hidden sm:inline">Edit</span>
                  </Link>
                  <button
                    type="button"
                    aria-label={`Delete ${s.commonName}`}
                    onClick={() => setPendingDelete(s)}
                    className="inline-flex min-h-11 items-center gap-2 rounded-full px-3 font-heading text-[0.9375rem] font-semibold text-[#9a3b2a] hover:bg-subtle"
                  >
                    <Icon name="trash" size={18} />
                    <span className="hidden sm:inline">Delete</span>
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {filtered.length > shown && (
        <Button variant="secondary" arrow={false} className="self-center" onClick={() => setShown((n) => n + PAGE)}>
          Show more
        </Button>
      )}

      <ConfirmDialog
        open={pendingDelete !== null}
        title={`Delete ${pendingDelete?.commonName ?? "this species"}?`}
        confirmLabel="Delete"
        destructive
        onConfirm={confirmDelete}
        onCancel={() => setPendingDelete(null)}
      >
        <i>{pendingDelete?.scientificName}</i> and its photos will be removed. This can&rsquo;t be undone (except by resetting the demo data).
      </ConfirmDialog>
    </div>
  );
}
