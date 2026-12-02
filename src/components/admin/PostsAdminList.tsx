"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { SearchField } from "@/components/species/SearchField";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { TagFilter } from "@/components/ui/TagFilter";
import { formatPostDate } from "@/data/format";
import type { Post } from "@/data/types";
import { deletePost, useAdminData } from "@/lib/admin/api";
import { useFileUrl } from "@/lib/admin/useFileUrl";
import { ConfirmDialog } from "./ConfirmDialog";
import { LoadingState } from "./fields";
import { useToast } from "./Toaster";

function Thumb({ post }: { post: Post }) {
  const url = useFileUrl(post.cover?.fileId);
  if (!post.cover) {
    return (
      <div aria-hidden="true" className="grid size-16 shrink-0 place-items-center rounded-xl border border-dashed border-field-line text-xs text-muted">
        Text
      </div>
    );
  }
  return url ? (
    // eslint-disable-next-line @next/next/no-img-element -- blob: URL from the demo store
    <img src={url} alt="" className="size-16 shrink-0 rounded-xl object-cover" />
  ) : (
    <div aria-hidden="true" className={`grid size-16 shrink-0 place-items-center rounded-xl ${post.cover.kind === "plant" ? "bg-ph-plant" : "bg-ph-animal"}`}>
      <Icon name={post.cover.kind === "plant" ? "leaf" : "paw"} size={24} className="text-primary opacity-45" />
    </div>
  );
}

export function PostsAdminList() {
  const { ready, data } = useAdminData();
  const toast = useToast();
  const [query, setQuery] = useState("");
  const [tag, setTag] = useState<string | null>(null);
  const [pending, setPending] = useState<Post | null>(null);

  const tags = useMemo(() => [...new Set((data?.posts ?? []).map((p) => p.tag))].sort(), [data]);
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (data?.posts ?? [])
      .filter((p) => !tag || p.tag === tag)
      .filter((p) => !q || `${p.title} ${p.excerpt}`.toLowerCase().includes(q))
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [data, query, tag]);

  if (!ready || !data) return <LoadingState label="Loading posts" />;

  function confirmDelete() {
    if (!pending) return;
    const title = pending.title;
    const result = deletePost(pending.slug);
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
        {tags.length > 0 && <TagFilter label="Filter by tag" tags={tags} value={tag} onChange={setTag} />}
      </div>

      <p role="status" className="font-heading text-[0.9375rem] font-semibold text-muted">
        {filtered.length} {filtered.length === 1 ? "post" : "posts"}
        {data.posts.length !== filtered.length && ` of ${data.posts.length}`}
      </p>

      {data.posts.length === 0 ? (
        <div className="flex flex-col items-start gap-4 rounded-[20px] border border-line bg-card p-8">
          <p className="font-heading text-h3 font-semibold">No posts yet</p>
          <p className="text-muted">Write the first announcement or news post.</p>
          <Button href="/admin/posts/new">New post</Button>
        </div>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-start gap-4 rounded-[20px] border border-line bg-card p-8">
          <p className="font-heading text-h3 font-semibold">No posts match</p>
          <Button
            variant="secondary"
            arrow={false}
            onClick={() => {
              setQuery("");
              setTag(null);
            }}
          >
            Clear filters
          </Button>
        </div>
      ) : (
        <ul aria-label="Posts" className="flex flex-col gap-3">
          {filtered.map((p) => (
            <li key={p.slug} className="flex items-center gap-4 rounded-[20px] border border-line bg-card p-3 md:p-4">
              <Thumb post={p} />
              <div className="flex min-w-0 flex-1 flex-col gap-1">
                <span className="line-clamp-2 font-heading text-lg font-semibold leading-snug">{p.title}</span>
                <span className="text-sm text-muted">
                  {p.tag} · <time dateTime={p.date}>{formatPostDate(p.date)}</time>
                </span>
              </div>
              <div className="flex shrink-0 items-center gap-1">
                <Link
                  href={`/admin/posts/${p.slug}`}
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

      <ConfirmDialog open={pending !== null} title="Delete this post?" confirmLabel="Delete" destructive onConfirm={confirmDelete} onCancel={() => setPending(null)}>
        &ldquo;{pending?.title}&rdquo; will be removed. This can&rsquo;t be undone (except by resetting the demo data).
      </ConfirmDialog>
    </div>
  );
}
