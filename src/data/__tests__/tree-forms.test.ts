import { getSpeciesTraits } from "@/data/describe-data";
import { getAllSpecies } from "@/data/species";
import { getSpeciesDetail } from "@/data/species-detail";
import { PART_SECTION, TREE_FORMS, treeParts } from "@/data/tree-forms";
import { SECTIONS } from "@/data/species-sections";

describe("schematic tree forms", () => {
  it("only describes plants that exist", async () => {
    const plants = new Set((await getAllSpecies()).filter((s) => s.kind === "plants").map((s) => s.slug));
    for (const slug of Object.keys(TREE_FORMS)) expect(plants.has(slug), slug).toBe(true);
  });

  it("draws flowers and fruit only where the trait table allows them", async () => {
    for (const [slug, form] of Object.entries(TREE_FORMS)) {
      const traits = await getSpeciesTraits(slug);
      if (traits.flowers === "yes") expect(form.flowers, slug).toBeDefined();
      if (traits.flowers === "no") expect(form.flowers, slug).toBeUndefined();
      if (traits["fruit.type"]) expect(form.fruit, slug).toBeDefined();
    }
  });

  it("gives conifers cones and no flowers", async () => {
    const conifers = (await getAllSpecies()).filter((s) => s.taxonomy.top === "Pinophyta" && TREE_FORMS[s.slug]);
    expect(conifers.length).toBeGreaterThan(0);
    for (const s of conifers) {
      expect(TREE_FORMS[s.slug].flowers, s.slug).toBeUndefined();
      expect(TREE_FORMS[s.slug].fruit?.kind, s.slug).toBe("cone");
      expect(treeParts(TREE_FORMS[s.slug]).map((p) => p.label)).toEqual(["Leaves", "Trunk and bark", "Cones"]);
    }
  });

  it("maps every part to a plant section the page shows", () => {
    const titles = SECTIONS.plants.map((s) => s.title);
    for (const section of Object.values(PART_SECTION)) expect(titles).toContain(section);
  });

  it("is attached to the species page detail", async () => {
    expect((await getSpeciesDetail("narra"))?.detail.tree).toBe(TREE_FORMS.narra);
    expect((await getSpeciesDetail("mango"))?.detail.tree).toBeUndefined();
  });
});
