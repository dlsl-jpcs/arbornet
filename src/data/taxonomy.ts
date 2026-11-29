/**
 * Taxonomic tree helpers for the Species page. Pure and client-safe: callers pass in the
 * species of one kind and a path of names from the top rank down (e.g. a division, a class).
 */
import { rankMatches } from "./search";
import type { Kind, RankKey, Species, Taxon } from "./types";

export const RANK_KEYS: RankKey[] = ["top", "class", "order", "family", "genus"];

const SINGULAR: Record<Exclude<RankKey, "top">, string> = { class: "Class", order: "Order", family: "Family", genus: "Genus" };
const PLURAL: Record<Exclude<RankKey, "top">, string> = { class: "Classes", order: "Orders", family: "Families", genus: "Genera" };

export function rankLabel(kind: Kind, rank: RankKey): string {
  return rank === "top" ? (kind === "plants" ? "Division" : "Phylum") : SINGULAR[rank];
}

export function rankPlural(kind: Kind, rank: RankKey): string {
  return rank === "top" ? (kind === "plants" ? "Divisions" : "Phyla") : PLURAL[rank];
}

const ASPECTS = [0.8, 1, 0.75, 1.333, 0.667];

/** A stable card aspect ratio for a taxon, so grid layouts don't shuffle between renders. */
export function aspectFor(key: string): number {
  let hash = 0;
  for (let i = 0; i < key.length; i++) hash = (hash * 31 + key.charCodeAt(i)) >>> 0;
  return ASPECTS[hash % ASPECTS.length];
}

const lineageOf = (s: Species): string[] => RANK_KEYS.map((k) => s.taxonomy[k].trim());

/** Species under `path` (the first `path.length` ranks must match). */
export function speciesInPath(species: Species[], path: string[]): Species[] {
  return species.filter((s) => path.every((name, i) => s.taxonomy[RANK_KEYS[i]].trim() === name));
}

/**
 * Turns a possibly partial selection (e.g. from a URL) into a full path, filling missing
 * parents from the data. `matched: false` when nothing in the data fits the selection.
 */
export function normalizePath(
  species: Species[],
  selected: Partial<Record<RankKey, string>>,
): { path: string[]; matched: boolean } {
  const provided = RANK_KEYS.filter((k) => selected[k]);
  if (!provided.length) return { path: [], matched: true };
  const hit = species.find((s) => provided.every((k) => s.taxonomy[k].trim() === selected[k]));
  if (!hit) return { path: [], matched: false };
  const deepest = Math.max(...provided.map((k) => RANK_KEYS.indexOf(k)));
  return { path: lineageOf(hit).slice(0, deepest + 1), matched: true };
}

/** Distinct names for rank `index`, given the parents in `path.slice(0, index)`. */
export function optionsAt(species: Species[], path: string[], index: number): string[] {
  const names = new Set<string>();
  for (const s of speciesInPath(species, path.slice(0, index))) {
    const name = s.taxonomy[RANK_KEYS[index]].trim();
    if (name) names.add(name);
  }
  return [...names].sort((a, b) => a.localeCompare(b));
}

type Bucket = { rank: RankKey; name: string; path: string[]; slugs: Set<string>; children: Set<string> };

function collect(species: Species[], from: number): Bucket[] {
  const buckets = new Map<string, Bucket>();
  for (const s of species) {
    const lineage = lineageOf(s);
    for (let r = from; r < RANK_KEYS.length; r++) {
      const path = lineage.slice(0, r + 1);
      if (path.some((n) => !n)) break;
      const key = path.join("\u0000");
      let b = buckets.get(key);
      if (!b) buckets.set(key, (b = { rank: RANK_KEYS[r], name: path[r], path, slugs: new Set(), children: new Set() }));
      b.slugs.add(s.slug);
      if (r + 1 < RANK_KEYS.length && lineage[r + 1]) b.children.add(lineage[r + 1]);
    }
  }
  return [...buckets.values()];
}

function toTaxon(b: Bucket, commonNames?: Record<string, string>): Taxon {
  return {
    rank: b.rank,
    name: b.name,
    commonName: commonNames?.[b.name],
    path: b.path,
    speciesCount: b.slugs.size,
    // Below a genus the children are species themselves.
    childCount: b.rank === "genus" ? b.slugs.size : b.children.size,
    aspect: aspectFor(b.path.join("/")),
  };
}

/** The groups one level below `path`, alphabetical. Empty once a genus is chosen. */
export function childrenAt(species: Species[], path: string[], commonNames?: Record<string, string>): Taxon[] {
  if (path.length >= RANK_KEYS.length) return [];
  return collect(speciesInPath(species, path), path.length)
    .filter((b) => b.path.length === path.length + 1)
    .map((b) => toTaxon(b, commonNames))
    .sort((a, b) => a.name.localeCompare(b.name));
}

/** "12 species · 4 genera"; a genus shows only its species count. */
export function describeCount(taxon: Taxon, kind: Kind): string {
  const species = `${taxon.speciesCount} species`;
  if (taxon.rank === "genus") return species;
  const child = RANK_KEYS[RANK_KEYS.indexOf(taxon.rank) + 1];
  const label = (taxon.childCount === 1 ? rankLabel(kind, child) : rankPlural(kind, child)).toLowerCase();
  return `${species} · ${taxon.childCount} ${label}`;
}

/** Groups (any rank below `path`) and species matching `query`, best match first. */
export function searchScope(
  species: Species[],
  path: string[],
  query: string,
  commonNames?: Record<string, string>,
): { groups: Taxon[]; species: Species[] } {
  const inScope = speciesInPath(species, path);
  const groups = collect(inScope, path.length).map((b) => toTaxon(b, commonNames));
  return {
    groups: rankMatches(query, groups, (t) => [t.name, t.commonName ?? ""]),
    species: rankMatches(query, inScope, (s) => [s.commonName, s.scientificName]),
  };
}
