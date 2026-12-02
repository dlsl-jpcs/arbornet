"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { SearchField } from "@/components/species/SearchField";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { TagFilter } from "@/components/ui/TagFilter";
import type { Publication } from "@/data/types";
import { deletePublication, useAdminData } from "@/lib/admin/api";
import { ConfirmDialog } from "./ConfirmDialog";
import { LoadingState } from "./fields";
import { useToast } from "./Toaster";

export function PublicationsAdminList() {
  const { ready, data } = useAdminData();
  const toast = useToast();
  const [query, setQuery] = useState("");
  const [type, setType] = useState<string | null>(null);
  const [pending, setPending] = useState<Publication | null>(null);

  const types = useMemo(() => [...new Set((data?.publications ?? []).map((p) => p.type))].sort(), [data]);
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (data?.publications ?? [])
      .filter((p) => !type || p.type === type)
      .filter((p) => !q || `${p.title} ${p.authors.join(" ")}`.toLowerCase().includes(q))
      .sort((a, b) => b.year - a.year || a.title.localeCompare(b.title));
  }, [data, query, type]);

  if (!ready || !data) return <LoadingState label="Loading publications" />;

  function confirmDelete() {
    if (!pending) return;
    const title = pending.title;
    const result = deletePublication(pending.slug);
    setPending(null);
    if (result.ok) toast(`“${title}” deleted.`);
    else toast(result.error, "error");
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end gap-x-6 gap-y-4">
        <div className="min-w-[240px] flex-1">
          <SearchField value={query} onChange={setQuery} onClear={() => setQuery("")} />
        </div>
        {types.length > 0 && <TagFilter label="Filter by type" tags={types} value={type} onChange={setType} />}
      </div>

      <p role="status" className="font-heading text-[0.9375rem] font-semibold text-muted">
        {filtered.length} {filtered.length === 1 ? "publication" : "publications"}
        {data.publications.length !== filtered.length && ` of ${data.publications.length}`}
      </p>

      {data.publications.length === 0 ? (
        <div className="flex flex-col items-start gap-4 rounded-[20px] border border-line bg-card p-8">
          <p className="font-heading text-h3 font-semibold">No publications yet</p>
          <p className="text-muted">Add the first thesis, survey or article.</p>
          <Button href="/admin/publications/new">New publication</Button>
        </div>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-start gap-4 rounded-[20px] border border-line bg-card p-8">
          <p className="font-heading text-h3 font-semibold">No publications match</p>
          <Button
            variant="secondary"
            arrow={false}
            onClick={() => {
              setQuery("");
              setType(null);
            }}
          >
            Clear filters
          </Button>
        </div>
      ) : (
        <ul aria-label="Publications" className="flex flex-col gap-3">
          {filtered.map((p) => (
            <li key={p.slug} className="flex items-center gap-4 rounded-[20px] border border-line bg-card p-3 md:p-4">
              <div className="flex min-w-0 flex-1 flex-col gap-1 pl-1">
                <span className="line-clamp-2 font-heading text-lg font-semibold leading-snug">{p.title}</span>
                <span className="text-sm text-muted">
                  {p.type} · {p.year} · {p.authors.join(", ")}
                </span>
                <span className="text-sm text-muted">{p.pdfFileId || p.pdf ? "PDF attached" : "No PDF"}</span>
              </div>
              <div className="flex shrink-0 items-center gap-1">
                <Link
                  href={`/admin/publications/${p.slug}`}
                  aria-label={`Edit ${p.title}`}
                  className="inline-flex min-h-11 items-center gap-2 rounded-full px-3 font-heading text-[0.9375rem] font-semibold text-link hover:bg-subtle"
                >
                  <Icon name="pencil" size={18} />
                  <span className="hidden sm:inline">Edit</span>
                </Link>
                <button
                  type="button"
                  aria-label={`Delete ${p.title}`}
                  onClick={() => setPending(p)}
                  className="inline-flex min-h-11 items-center gap-2 rounded-full px-3 font-heading text-[0.9375rem] font-semibold text-[#9a3b2a] hover:bg-subtle"
                >
                  <Icon name="trash" size={18} />
                  <span className="hidden sm:inline">Delete</span>
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <ConfirmDialog open={pending !== null} title="Delete this publication?" confirmLabel="Delete" destructive onConfirm={confirmDelete} onCancel={() => setPending(null)}>
        &ldquo;{pending?.title}&rdquo; and its PDF will be removed. This can&rsquo;t be undone (except by resetting the demo data).
      </ConfirmDialog>
    </div>
  );
}
