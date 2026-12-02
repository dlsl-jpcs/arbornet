"use client";

import { Button } from "@/components/ui/Button";
import { TagFilter, useTagFeed } from "@/components/ui/TagFilter";
import type { Publication } from "@/data/types";
import { PublicationRow } from "./PublicationRow";

export function PublicationsFeed({ publications }: { publications: Publication[] }) {
  const feed = useTagFeed(publications, (p) => p.type);

  if (publications.length === 0) {
    return (
      <div className="rounded-[20px] border border-line bg-card px-6 py-12 text-center">
        <p className="font-heading text-xl font-semibold">No publications yet</p>
        <p className="mt-2 text-muted">Theses, surveys and articles will show up here.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <TagFilter label="Filter by type" tags={feed.tags} value={feed.tag} onChange={feed.choose} />

      <ul aria-label="Publications" className="flex flex-col gap-6">
        {feed.visible.map((p) => (
          <li key={p.slug}>
            <PublicationRow publication={p} />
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
