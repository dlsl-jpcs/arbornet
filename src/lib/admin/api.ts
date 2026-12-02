/**
 * The admin panel's data API. Every write the admin makes goes through here and returns a Result,
 * so the UI already handles failure. Today it talks to the browser-only demo store; the backend
 * replaces this file (and `store.ts` / `files.ts`) without touching the screens.
 */
import { useSyncExternalStore } from "react";
import type { AdminSpecies, Post, Publication, TraitSchema } from "@/data/types";
import { clearFiles, deleteFile } from "./files";
import { fail, getData, mutate, resetStore, subscribe, type Result } from "./store";

/** Reactive view of the store. `ready` is false until the browser has loaded it (distinct from "empty"). */
export function useAdminData() {
  const data = useSyncExternalStore(subscribe, getData, () => null);
  return { ready: data !== null, data };
}

function fileIds(s: AdminSpecies): string[] {
  return [s.photos.main, ...Object.values(s.photos.parts)].filter((id): id is string => Boolean(id));
}

/** Creates or updates a species. Pass `originalSlug` when editing, so a changed slug replaces the old record. */
export function saveSpecies(species: AdminSpecies, originalSlug?: string): Result {
  const current = getData();
  if (!current) return fail("The admin data hasn't loaded yet.");
  if (current.species.some((s) => s.slug === species.slug && s.slug !== originalSlug)) {
    return fail("Another species already uses this slug.");
  }
  const previous = originalSlug ? current.species.find((s) => s.slug === originalSlug) : undefined;
  const record = { ...species, updatedAt: new Date().toISOString() };
  const saved = mutate((d) => ({
    ...d,
    species: previous ? d.species.map((s) => (s.slug === originalSlug ? record : s)) : [...d.species, record],
  }));
  if (saved.ok && previous) {
    const kept = new Set(fileIds(record));
    fileIds(previous).filter((id) => !kept.has(id)).forEach((id) => void deleteFile(id));
  }
  return saved;
}

export function deleteSpecies(slug: string): Result {
  const target = getData()?.species.find((s) => s.slug === slug);
  const saved = mutate((d) => ({ ...d, species: d.species.filter((s) => s.slug !== slug) }));
  if (saved.ok && target) fileIds(target).forEach((id) => void deleteFile(id));
  return saved;
}

/** Saves a changed trait schema together with the species whose trait values it changed. */
export function saveSchema(schema: TraitSchema, species: AdminSpecies[]): Result {
  return mutate((d) => ({ ...d, schema, species }));
}

export function savePost(post: Post, originalSlug?: string): Result {
  const current = getData();
  if (!current) return fail("The admin data hasn't loaded yet.");
  if (current.posts.some((p) => p.slug === post.slug && p.slug !== originalSlug)) return fail("Another post already uses this slug.");
  const previous = originalSlug ? current.posts.find((p) => p.slug === originalSlug) : undefined;
  const saved = mutate((d) => ({
    ...d,
    posts: previous ? d.posts.map((p) => (p.slug === originalSlug ? post : p)) : [post, ...d.posts],
  }));
  if (saved.ok && previous?.cover?.fileId && previous.cover.fileId !== post.cover?.fileId) void deleteFile(previous.cover.fileId);
  return saved;
}

export function deletePost(slug: string): Result {
  const target = getData()?.posts.find((p) => p.slug === slug);
  const saved = mutate((d) => ({ ...d, posts: d.posts.filter((p) => p.slug !== slug) }));
  if (saved.ok && target?.cover?.fileId) void deleteFile(target.cover.fileId);
  return saved;
}

export function savePublication(pub: Publication, originalSlug?: string): Result {
  const current = getData();
  if (!current) return fail("The admin data hasn't loaded yet.");
  if (current.publications.some((p) => p.slug === pub.slug && p.slug !== originalSlug)) {
    return fail("Another publication already uses this slug.");
  }
  const previous = originalSlug ? current.publications.find((p) => p.slug === originalSlug) : undefined;
  const saved = mutate((d) => ({
    ...d,
    publications: previous ? d.publications.map((p) => (p.slug === originalSlug ? pub : p)) : [pub, ...d.publications],
  }));
  if (saved.ok && previous?.pdfFileId && previous.pdfFileId !== pub.pdfFileId) void deleteFile(previous.pdfFileId);
  return saved;
}

export function deletePublication(slug: string): Result {
  const target = getData()?.publications.find((p) => p.slug === slug);
  const saved = mutate((d) => ({ ...d, publications: d.publications.filter((p) => p.slug !== slug) }));
  if (saved.ok && target?.pdfFileId) void deleteFile(target.pdfFileId);
  return saved;
}

export async function resetDemo(): Promise<Result> {
  const saved = resetStore();
  if (saved.ok) await clearFiles();
  return saved;
}
