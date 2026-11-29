import {
  aspectFor,
  childrenAt,
  describeCount,
  normalizePath,
  optionsAt,
  rankLabel,
  rankPlural,
  searchScope,
  speciesInPath,
} from "@/data/taxonomy";
import type { Species, Taxon } from "@/data/types";

const sp = (slug: string, common: string, sci: string, top: string, cls: string, order: string, family: string, genus: string): Species => ({
  slug,
  commonName: common,
  scientificName: sci,
  kind: "plants",
  taxonomy: { top, class: cls, order, family, genus },
  photoAspect: 1,
});

const MAG = "Magnoliophyta";
const DICOT = "Magnoliopsida";
const species: Species[] = [
  sp("narra", "Narra", "Pterocarpus indicus", MAG, DICOT, "Fabales", "Fabaceae", "Pterocarpus"),
  sp("rain-tree", "Rain tree", "Samanea saman", MAG, DICOT, "Fabales", "Fabaceae", "Samanea"),
  sp("banaba", "Banaba", "Lagerstroemia speciosa", MAG, DICOT, "Myrtales", "Lythraceae", "Lagerstroemia"),
  sp("duhat", "Duhat", "Syzygium cumini", MAG, DICOT, "Myrtales", "Myrtaceae", "Syzygium"),
  sp("sword-fern", "Sword brake fern", "Pteris ensiformis", "Pteridophyta", "Polypodiopsida", "Polypodiales", "Pteridaceae", "Pteris"),
];

describe("rank labels", () => {
  it("names the top rank by kind and pluralises irregular ranks", () => {
    expect(rankLabel("plants", "top")).toBe("Division");
    expect(rankLabel("animals", "top")).toBe("Phylum");
    expect(rankPlural("animals", "top")).toBe("Phyla");
    expect(rankPlural("plants", "genus")).toBe("Genera");
    expect(rankPlural("plants", "family")).toBe("Families");
  });
});

describe("childrenAt", () => {
  it("lists the top rank alphabetically with counts", () => {
    const kids = childrenAt(species, []);
    expect(kids.map((t) => t.name)).toEqual(["Magnoliophyta", "Pteridophyta"]);
    expect(kids[0]).toMatchObject({ rank: "top", speciesCount: 4, childCount: 1, path: ["Magnoliophyta"] });
  });

  it("lists the next rank under a path, with full paths and common names", () => {
    const kids = childrenAt(species, [MAG, DICOT], { Fabales: "Legumes and allies" });
    expect(kids.map((t) => t.name)).toEqual(["Fabales", "Myrtales"]);
    expect(kids[0]).toMatchObject({ rank: "order", speciesCount: 2, childCount: 1, commonName: "Legumes and allies", path: [MAG, DICOT, "Fabales"] });
    expect(kids[1]).toMatchObject({ speciesCount: 2, childCount: 2 });
    expect(kids[1].commonName).toBeUndefined();
  });

  it("returns nothing once a genus is chosen (species are listed by speciesInPath)", () => {
    expect(childrenAt(species, [MAG, DICOT, "Fabales", "Fabaceae", "Pterocarpus"])).toEqual([]);
  });

  it("gives every taxon a stable aspect ratio and skips blank taxonomy values", () => {
    const withBlank = [...species, sp("odd", "Odd", "Odd odd", MAG, DICOT, "  ", "Fabaceae", "Odd")];
    const kids = childrenAt(withBlank, [MAG, DICOT]);
    expect(kids.map((t) => t.name)).toEqual(["Fabales", "Myrtales"]);
    expect(childrenAt(species, [])[0].aspect).toBe(aspectFor("Magnoliophyta"));
  });
});

describe("speciesInPath", () => {
  it("returns only species under the path", () => {
    expect(speciesInPath(species, [MAG, DICOT, "Fabales"]).map((s) => s.slug)).toEqual(["narra", "rain-tree"]);
    expect(speciesInPath(species, []).length).toBe(5);
  });
});

describe("normalizePath", () => {
  it("fills in missing parents from the data", () => {
    expect(normalizePath(species, { genus: "Pterocarpus" })).toEqual({
      path: [MAG, DICOT, "Fabales", "Fabaceae", "Pterocarpus"],
      matched: true,
    });
    expect(normalizePath(species, { order: "Myrtales" }).path).toEqual([MAG, DICOT, "Myrtales"]);
  });

  it("treats no selection as the root", () => {
    expect(normalizePath(species, {})).toEqual({ path: [], matched: true });
    expect(normalizePath(species, { top: "" })).toEqual({ path: [], matched: true });
  });

  it("reports unmatched or contradictory selections", () => {
    expect(normalizePath(species, { genus: "Nothing" })).toEqual({ path: [], matched: false });
    expect(normalizePath(species, { top: "Pteridophyta", genus: "Pterocarpus" })).toEqual({ path: [], matched: false });
  });
});

describe("optionsAt", () => {
  it("cascades from the chosen parents", () => {
    expect(optionsAt(species, [], 0)).toEqual(["Magnoliophyta", "Pteridophyta"]);
    expect(optionsAt(species, [MAG, DICOT], 2)).toEqual(["Fabales", "Myrtales"]);
    expect(optionsAt(species, [MAG, DICOT, "Fabales"], 3)).toEqual(["Fabaceae"]);
  });
});

describe("describeCount", () => {
  const taxon = (over: Partial<Taxon>): Taxon => ({ rank: "order", name: "X", path: ["X"], speciesCount: 2, childCount: 1, aspect: 1, ...over });

  it("pluralises species and child ranks", () => {
    expect(describeCount(taxon({}), "plants")).toBe("2 species · 1 family");
    expect(describeCount(taxon({ childCount: 2 }), "plants")).toBe("2 species · 2 families");
    expect(describeCount(taxon({ rank: "top", speciesCount: 4, childCount: 1 }), "plants")).toBe("4 species · 1 class");
    expect(describeCount(taxon({ rank: "top", speciesCount: 4, childCount: 3 }), "animals")).toBe("4 species · 3 classes");
    expect(describeCount(taxon({ rank: "family", speciesCount: 2, childCount: 2 }), "plants")).toBe("2 species · 2 genera");
    expect(describeCount(taxon({ rank: "family", speciesCount: 1, childCount: 1 }), "plants")).toBe("1 species · 1 genus");
  });

  it("shows only the species count for a genus", () => {
    expect(describeCount(taxon({ rank: "genus", speciesCount: 1, childCount: 1 }), "plants")).toBe("1 species");
    expect(describeCount(taxon({ rank: "genus", speciesCount: 3, childCount: 3 }), "plants")).toBe("3 species");
  });
});

describe("searchScope", () => {
  it("finds groups at any rank and species, best match first", () => {
    const r = searchScope(species, [], "pter");
    expect(r.groups.map((g) => g.name)).toEqual(["Pteris", "Pteridaceae", "Pterocarpus", "Pteridophyta"]);
    expect(r.groups[0]).toMatchObject({ rank: "genus", path: ["Pteridophyta", "Polypodiopsida", "Polypodiales", "Pteridaceae", "Pteris"], speciesCount: 1 });
    expect(r.species.map((s) => s.slug)).toEqual(["sword-fern", "narra"]);
  });

  it("stays inside the current path", () => {
    const r = searchScope(species, [MAG, DICOT, "Fabales"], "pter");
    expect(r.groups.map((g) => g.name)).toEqual(["Pterocarpus"]);
    expect(r.species.map((s) => s.slug)).toEqual(["narra"]);
  });

  it("matches groups by their common name", () => {
    const r = searchScope(species, [], "legumes", { Fabales: "Legumes and allies" });
    expect(r.groups.map((g) => g.name)).toEqual(["Fabales"]);
    expect(r.groups[0].commonName).toBe("Legumes and allies");
  });

  it("matches species by common name and returns nothing for an empty or unmatched query", () => {
    expect(searchScope(species, [], "banaba").species.map((s) => s.slug)).toEqual(["banaba"]);
    expect(searchScope(species, [], "   ")).toEqual({ groups: [], species: [] });
    expect(searchScope(species, [], "zzzz")).toEqual({ groups: [], species: [] });
  });

  it("ignores blank taxonomy values without throwing", () => {
    const withBlank = [...species, sp("odd", "Odd", "Odd odd", MAG, DICOT, "", "Fabaceae", "Odd")];
    expect(() => searchScope(withBlank, [], "odd")).not.toThrow();
    expect(searchScope(withBlank, [], "odd").species.map((s) => s.slug)).toEqual(["odd"]);
  });
});

describe("aspectFor", () => {
  it("is deterministic and one of the known ratios", () => {
    expect(aspectFor("Fabales")).toBe(aspectFor("Fabales"));
    expect([0.8, 1, 0.75, 1.333, 0.667]).toContain(aspectFor("Anything"));
  });
});
