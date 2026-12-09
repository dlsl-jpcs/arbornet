import { getMapQuadrants } from "@/data/map";
import { getAllSpecies } from "@/data/species";

describe("placeholder map data", () => {
  it("returns the four quadrants in map order", async () => {
    const quadrants = await getMapQuadrants();
    expect(quadrants.map((q) => q.id)).toEqual(["nw", "ne", "sw", "se"]);
    for (const q of quadrants) {
      expect(q.name.trim()).not.toBe("");
      expect(q.blurb.trim()).not.toBe("");
    }
  });

  it("places every species in exactly one quadrant", async () => {
    const [quadrants, all] = await Promise.all([getMapQuadrants(), getAllSpecies()]);
    const placed = quadrants.flatMap((q) => q.species.map((s) => s.slug));
    expect(placed.length).toBe(all.length);
    expect(new Set(placed)).toEqual(new Set(all.map((s) => s.slug)));
  });

  it("leaves no quadrant empty and mixes plants with animals", async () => {
    for (const q of await getMapQuadrants()) {
      expect(q.species.length, q.id).toBeGreaterThan(0);
      expect(q.species.some((s) => s.kind === "plants"), `${q.id} plants`).toBe(true);
      expect(q.species.some((s) => s.kind === "animals"), `${q.id} animals`).toBe(true);
    }
  });

  it("gives every species a positive count and totals them per quadrant", async () => {
    for (const q of await getMapQuadrants()) {
      for (const s of q.species) {
        expect(Number.isInteger(s.count), `${s.slug} count`).toBe(true);
        expect(s.count, `${s.slug} count`).toBeGreaterThan(0);
      }
      expect(q.total, q.id).toBe(q.species.reduce((sum, s) => sum + s.count, 0));
    }
  });

  it("sorts species by common name and is stable across calls", async () => {
    const first = await getMapQuadrants();
    const second = await getMapQuadrants();
    expect(second.map((q) => q.species.map((s) => s.slug))).toEqual(first.map((q) => q.species.map((s) => s.slug)));
    for (const q of first) {
      const names = q.species.map((s) => s.commonName);
      expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b)));
    }
  });
});
