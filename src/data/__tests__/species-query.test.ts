import { buildSearch, parseBrowseState, type BrowseState } from "@/data/species-query";
import type { Kind, Species } from "@/data/types";

const sp = (slug: string, kind: Kind, top: string, cls: string, order: string, family: string, genus: string): Species => ({
  slug,
  commonName: slug,
  scientificName: `${genus} sp`,
  kind,
  taxonomy: { top, class: cls, order, family, genus },
  photoAspect: 1,
});

const all: Species[] = [
  sp("narra", "plants", "Magnoliophyta", "Magnoliopsida", "Fabales", "Fabaceae", "Pterocarpus"),
  sp("bulbul", "animals", "Chordata", "Aves", "Passeriformes", "Pycnonotidae", "Hypsipetes"),
];
const FAB = ["Magnoliophyta", "Magnoliopsida", "Fabales"];

describe("parseBrowseState", () => {
  it("reads old home-page links", () => {
    expect(parseBrowseState("?kind=animals&q=bul", all)).toEqual({ kind: "animals", path: [], q: "bul", view: "grid" });
    expect(parseBrowseState("?kind=plants&q=narra", all)).toMatchObject({ kind: "plants", q: "narra" });
    expect(parseBrowseState("", all)).toEqual({ kind: "plants", path: [], q: "", view: "grid" });
  });

  it("falls back to defaults for unknown values", () => {
    expect(parseBrowseState("?kind=bogus&view=bogus", all)).toMatchObject({ kind: "plants", view: "grid" });
    expect(parseBrowseState("?view=rows", all).view).toBe("rows");
  });

  it("takes the first of repeated params and accepts search-param records", () => {
    expect(parseBrowseState({ q: ["a", "b"], kind: "animals" }, all)).toMatchObject({ q: "a", kind: "animals" });
    expect(parseBrowseState(new URLSearchParams("q=x&q=y"), all).q).toBe("x");
    expect(parseBrowseState({ q: undefined }, all).q).toBe("");
  });

  it("treats a whitespace-only query as empty", () => {
    expect(parseBrowseState("?q=%20%20", all).q).toBe("");
  });

  it("fills in missing parents and uses phylum for animals", () => {
    expect(parseBrowseState("?genus=Pterocarpus", all).path).toEqual([...FAB, "Fabaceae", "Pterocarpus"]);
    expect(parseBrowseState("?kind=animals&phylum=Chordata&class=Aves", all).path).toEqual(["Chordata", "Aves"]);
  });

  it("ignores selections that match nothing, including other kinds' taxa", () => {
    expect(parseBrowseState("?genus=Nothing", all).path).toEqual([]);
    expect(parseBrowseState("?kind=animals&genus=Pterocarpus", all).path).toEqual([]);
    expect(parseBrowseState("?kind=animals&division=Magnoliophyta", all).path).toEqual([]);
  });
});

describe("buildSearch", () => {
  const base: BrowseState = { kind: "plants", path: [], q: "", view: "grid" };

  it("omits defaults", () => {
    expect(buildSearch(base)).toBe("");
  });

  it("writes rank params by kind, in order", () => {
    expect(buildSearch({ ...base, path: FAB })).toBe("?division=Magnoliophyta&class=Magnoliopsida&order=Fabales");
    expect(buildSearch({ ...base, kind: "animals", path: ["Chordata"] })).toBe("?kind=animals&phylum=Chordata");
  });

  it("adds q and view last", () => {
    expect(buildSearch({ ...base, q: "nar", view: "rows" })).toBe("?q=nar&view=rows");
  });

  it("round-trips awkward values", () => {
    const states: BrowseState[] = [
      base,
      { kind: "animals", path: ["Chordata", "Aves"], q: "a b&c=d%", view: "rows" },
      { kind: "plants", path: [...FAB, "Fabaceae", "Pterocarpus"], q: "<ñ>(x)", view: "grid" },
    ];
    for (const state of states) expect(parseBrowseState(buildSearch(state), all)).toEqual(state);
  });
});
