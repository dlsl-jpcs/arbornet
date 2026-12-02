/** Pure validation and slug helpers for the admin forms. Each returns a map of field → message (empty = valid). */
import { RANK_KEYS, rankLabel } from "@/data/taxonomy";
import type { AdminSpecies, Post, Publication } from "@/data/types";

export type Errors = Record<string, string>;

/** Slugs that would collide with fixed routes (e.g. /species/describe). */
export const RESERVED_SPECIES_SLUGS = ["describe", "new"];

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function slugError(slug: string, taken: string[], reserved: string[] = []): string | undefined {
  if (!slug) return "Enter a web address name (slug).";
  if (!SLUG.test(slug)) return "Use lowercase letters, numbers and single hyphens only.";
  if (reserved.includes(slug)) return `"${slug}" is reserved. Choose another.`;
  if (taken.includes(slug)) return "Another entry already uses this slug.";
  return undefined;
}

export function validateSpecies(s: AdminSpecies, others: AdminSpecies[]): Errors {
  const e: Errors = {};
  if (!s.commonName.trim()) e.commonName = "Enter the common name.";
  if (!s.scientificName.trim()) e.scientificName = "Enter the scientific name.";
  const slug = slugError(s.slug, others.map((o) => o.slug), RESERVED_SPECIES_SLUGS);
  if (slug) e.slug = slug;
  for (const rank of RANK_KEYS) {
    if (!s.taxonomy[rank]?.trim()) e[`taxonomy.${rank}`] = `Enter the ${rankLabel(s.kind, rank).toLowerCase()}.`;
  }
  if (s.model?.trim() && !/^(https?:\/\/|\/)\S+$/.test(s.model.trim())) e.model = "Enter a web address or a path starting with /.";
  return e;
}

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

export function validatePost(p: Post, others: Post[]): Errors {
  const e: Errors = {};
  if (!p.title.trim()) e.title = "Enter a title.";
  const slug = slugError(p.slug, others.map((o) => o.slug));
  if (slug) e.slug = slug;
  if (!p.tag.trim()) e.tag = "Choose or enter a tag.";
  if (!ISO_DATE.test(p.date) || Number.isNaN(Date.parse(p.date))) e.date = "Choose a date.";
  if (!p.excerpt.trim()) e.excerpt = "Enter a short summary.";
  if (!p.body.some((para) => para.trim())) e.body = "Write at least one paragraph.";
  return e;
}

export function validatePublication(p: Publication, others: Publication[]): Errors {
  const e: Errors = {};
  if (!p.title.trim()) e.title = "Enter a title.";
  const slug = slugError(p.slug, others.map((o) => o.slug));
  if (slug) e.slug = slug;
  if (!p.type.trim()) e.type = "Choose or enter a type.";
  if (!Number.isInteger(p.year) || p.year < 1900 || p.year > 2100) e.year = "Enter a year between 1900 and 2100.";
  if (!p.authors.some((a) => a.trim())) e.authors = "Add at least one author.";
  if (!p.abstract.some((para) => para.trim())) e.abstract = "Write at least one paragraph.";
  if (!p.fact.trim()) e.fact = "Enter a one-line takeaway.";
  if (p.url?.trim() && !/^https?:\/\/\S+$/.test(p.url.trim())) e.url = "Enter a full web address starting with http.";
  return e;
}
