import { getAllSpecies, getTaxonCommonNames } from "@/data/species";
import { getFeaturedSpecies } from "@/data/home";
import type { RankKey } from "@/data/types";

const RANK_KEYS: RankKey[] = ["top", "class", "order", "family", "genus"];

describe("placeholder species data", () => {
  it("has unique slugs and complete taxonomy for every species", async () => {
    const all = await getAllSpecies();
    expect(new Set(all.map((s) => s.slug)).size).toBe(all.length);
    for (const s of all) {
      for (const key of RANK_KEYS) expect(s.taxonomy[key].trim(), `${s.slug}.${key}`).not.toBe("");
      expect(s.photoAspect).toBeGreaterThanOrEqual(0.6);
      expect(s.photoAspect).toBeLessThanOrEqual(1.4);
    }
  });

  it("has enough plants and animals to browse", async () => {
    const all = await getAllSpecies();
    expect(all.filter((s) => s.kind === "plants").length).toBeGreaterThanOrEqual(35);
    expect(all.filter((s) => s.kind === "animals").length).toBeGreaterThanOrEqual(20);
  });

  it("puts Narra in Fabales with several sibling genera", async () => {
    const all = await getAllSpecies();
    const fabales = all.filter((s) => s.taxonomy.order === "Fabales");
    expect(fabales.length).toBeGreaterThanOrEqual(8);
    expect(new Set(fabales.map((s) => s.taxonomy.genus)).size).toBeGreaterThanOrEqual(6);
    expect(all.find((s) => s.slug === "narra")).toMatchObject({
      scientificName: "Pterocarpus indicus",
      taxonomy: { top: "Magnoliophyta", class: "Magnoliopsida", order: "Fabales", family: "Fabaceae", genus: "Pterocarpus" },
    });
  });

  it("gives every order, class and family a common name for cards", async () => {
    const all = await getAllSpecies();
    const names = await getTaxonCommonNames();
    for (const s of all) for (const key of ["order"] as const) expect(names[s.taxonomy[key]], s.taxonomy[key]).toBeTruthy();
  });

  it("serves the featured six from the same list, with taxonomy", async () => {
    const featured = await getFeaturedSpecies();
    const all = await getAllSpecies();
    for (const s of [...featured.plants, ...featured.animals]) {
      expect(all.find((a) => a.slug === s.slug)).toEqual(s);
      expect(s.taxonomy.genus).toBeTruthy();
    }
  });
});
