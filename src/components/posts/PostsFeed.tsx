"use client";

import { Button } from "@/components/ui/Button";
import { TagFilter, useTagFeed } from "@/components/ui/TagFilter";
import type { Post } from "@/data/types";
import { PostRow } from "./PostRow";

export function PostsFeed({ posts }: { posts: Post[] }) {
  const feed = useTagFeed(posts, (p) => p.tag);

  if (posts.length === 0) {
    return (
      <div className="rounded-[20px] border border-line bg-card px-6 py-12 text-center">
        <p className="font-heading text-xl font-semibold">No posts yet</p>
        <p className="mt-2 text-muted">Announcements and news will show up here.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <TagFilter label="Filter by type" tags={feed.tags} value={feed.tag} onChange={feed.choose} />

      <ul aria-label="Posts and announcements" className="flex flex-col gap-6">
        {feed.visible.map((p) => (
          <li key={p.slug}>
            <PostRow post={p} />
          </li>
        ))}
      </ul>

      {feed.hasMore && (
        <Button variant="secondary" arrow={false} className="self-center" onClick={feed.loadMore}>
          Load more
        </Button>
      )}
    </div>
  );
}
