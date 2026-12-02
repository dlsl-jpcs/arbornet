"use client";

import { useEffect, useState } from "react";
import { getFileUrl } from "./files";

/** Displayable URL for an uploaded file id (undefined while loading, or if there is none). */
export function useFileUrl(id?: string): string | undefined {
  const [url, setUrl] = useState<{ id: string; url: string } | null>(null);
  useEffect(() => {
    if (!id) return;
    let live = true;
    getFileUrl(id).then((u) => {
      if (live && u) setUrl({ id, url: u });
    });
    return () => {
      live = false;
    };
  }, [id]);
  return id && url?.id === id ? url.url : undefined;
}

/** URLs for several file ids at once, keyed by id. */
export function useFileUrls(ids: (string | undefined)[]): Record<string, string> {
  const key = ids.filter(Boolean).join(",");
  const [urls, setUrls] = useState<Record<string, string>>({});
  useEffect(() => {
    let live = true;
    const wanted = key ? key.split(",") : [];
    Promise.all(wanted.map(async (id) => [id, await getFileUrl(id)] as const)).then((pairs) => {
      if (live) setUrls(Object.fromEntries(pairs.filter((p): p is readonly [string, string] => Boolean(p[1]))));
    });
    return () => {
      live = false;
    };
  }, [key]);
  return urls;
}
