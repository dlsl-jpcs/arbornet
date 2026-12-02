/** "Search by description": page state <-> URL query string, and the matching itself. Pure and client-safe. */
import { reader, type Input } from "./species-query";
import type { Kind, Species, SpeciesTraits, TraitGroup, TraitSchema } from "./types";

/** `values` maps "group.field" → chosen option, and "group" → "yes" | "no" for presence toggles. */
export type DescribeState = { kind: Kind; values: Record<string, string>; view: "grid" | "rows" };

export const fieldKey = (group: TraitGroup, fieldId: string) => `${group.id}.${fieldId}`;

/** Reads state from a query string, dropping anything that isn't in the schema. */
export function parseDescribeState(input: Input, schema: TraitSchema): DescribeState {
  const get = reader(input);
  const kind: Kind = get("kind") === "animals" ? "animals" : "plants";
  const view = get("view") === "rows" ? "rows" : "grid";
  const values: Record<string, string> = {};
  for (const group of schema[kind]) {
    if (group.presence) {
      const p = get(group.id);
      if (p === "yes" || p === "no") values[group.id] = p;
    }
    if (values[group.id] === "no") continue; // a "no" leaves nothing else to describe
    for (const field of group.fields) {
      const key = fieldKey(group, field.id);
      const v = get(key);
      if (v && field.options.includes(v)) values[key] = v;
    }
  }
  return { kind, values, view };
}

/** "" or "?kind=…&leaf.shape=…&view=rows" — defaults and empty values are left out. */
export function buildDescribeSearch(state: DescribeState): string {
  const params = new URLSearchParams();
  if (state.kind !== "plants") params.set("kind", state.kind);
  for (const [key, value] of Object.entries(state.values)) params.set(key, value);
  if (state.view !== "grid") params.set("view", state.view);
  const text = params.toString();
  return text ? `?${text}` : "";
}

/** Returns `values` with one choice changed ("" clears it). Saying a group is absent ("no") discards its details. */
export function setTraitValue(values: Record<string, string>, key: string, value: string): Record<string, string> {
  const next = { ...values };
  if (value) next[key] = value;
  else delete next[key];
  if (value === "no") for (const k of Object.keys(next)) if (k.startsWith(`${key}.`)) delete next[k];
  return next;
}

export type Match = { species: Species; matched: number; total: number };

/**
 * Ranks species of one kind by how many of the chosen traits they match. Species matching none
 * are left out; ties sort by common name. Returns [] when nothing is chosen.
 */
export function matchSpecies(
  species: Species[],
  table: Record<string, SpeciesTraits>,
  values: Record<string, string>,
): Match[] {
  const chosen = Object.entries(values);
  if (chosen.length === 0) return [];
  return species
    .map((s) => ({ species: s, matched: chosen.filter(([key, value]) => table[s.slug]?.[key] === value).length, total: chosen.length }))
    .filter((m) => m.matched > 0)
    .sort((a, b) => b.matched - a.matched || a.species.commonName.localeCompare(b.species.commonName));
}
