/** Species page state <-> URL query string. Pure and client-safe. */
import { normalizePath, RANK_KEYS } from "./taxonomy";
import type { Kind, RankKey, Species } from "./types";

export type BrowseState = { kind: Kind; path: string[]; q: string; view: "grid" | "rows" };

export type Input = string | URLSearchParams | Record<string, string | string[] | undefined>;

/** Query-string key for each rank; the top rank is a division for plants, a phylum for animals. */
function paramFor(kind: Kind, rank: RankKey): string {
  return rank === "top" ? (kind === "plants" ? "division" : "phylum") : rank;
}

export function reader(input: Input): (name: string) => string | undefined {
  if (typeof input === "string") {
    const params = new URLSearchParams(input);
    return (name) => params.get(name) ?? undefined;
  }
  if (input instanceof URLSearchParams) return (name) => input.get(name) ?? undefined;
  return (name) => {
    const value = input[name];
    return Array.isArray(value) ? value[0] : value;
  };
}

/** Reads state from a query string, ignoring anything unknown or that matches no species. */
export function parseBrowseState(input: Input, all: Species[]): BrowseState {
  const get = reader(input);
  const kind: Kind = get("kind") === "animals" ? "animals" : "plants";
  const view = get("view") === "rows" ? "rows" : "grid";
  const rawQ = get("q") ?? "";
  const selected: Partial<Record<RankKey, string>> = {};
  for (const rank of RANK_KEYS) {
    const value = get(paramFor(kind, rank))?.trim();
    if (value) selected[rank] = value;
  }
  const { path } = normalizePath(
    all.filter((s) => s.kind === kind),
    selected,
  );
  return { kind, path, q: rawQ.trim() ? rawQ : "", view };
}

/** "" or "?kind=…&division=…&q=…&view=rows" — defaults and empty values are left out. */
export function buildSearch(state: BrowseState): string {
  const params = new URLSearchParams();
  if (state.kind !== "plants") params.set("kind", state.kind);
  state.path.forEach((name, i) => params.set(paramFor(state.kind, RANK_KEYS[i]), name));
  if (state.q) params.set("q", state.q);
  if (state.view !== "grid") params.set("view", state.view);
  const text = params.toString();
  return text ? `?${text}` : "";
}
