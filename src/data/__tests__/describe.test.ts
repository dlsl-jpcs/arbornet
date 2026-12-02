import { buildDescribeSearch, matchSpecies, parseDescribeState } from "@/data/describe-query";
import type { Species, SpeciesTraits, TraitSchema } from "@/data/types";

const schema: TraitSchema = {
  plants: [
    { id: "leaf", label: "Leaf", fields: [{ id: "shape", label: "Shape", options: ["Ovate", "Linear"] }] },
    {
      id: "flowers",
      label: "Flowers",
      presence: true,
      fields: [{ id: "colour", label: "Colour", options: ["Yellow", "Pink"] }],
    },
  ],
  animals: [{ id: "body", label: "Body", fields: [{ id: "type", label: "Body type", options: ["Bird"] }] }],
};

const sp = (slug: string, commonName: string): Species => ({
  slug,
  commonName,
  scientificName: commonName,
  kind: "plants",
  taxonomy: { top: "T", class: "C", order: "O", family: "F", genus: "G" },
  photoAspect: 1,
});

describe("parseDescribeState / buildDescribeSearch", () => {
  it("round-trips valid choices and omits defaults", () => {
    const state = parseDescribeState("leaf.shape=Ovate&flowers=yes&flowers.colour=Pink", schema);
    expect(state.values).toEqual({ "leaf.shape": "Ovate", flowers: "yes", "flowers.colour": "Pink" });
    expect(buildDescribeSearch({ kind: "plants", values: {}, view: "grid" })).toBe("");
    expect(parseDescribeState(buildDescribeSearch(state), schema)).toEqual(state);
  });

  it("drops unknown keys and options, and details under a presence of 'no'", () => {
    const state = parseDescribeState("leaf.shape=Round&nope=1&flowers=no&flowers.colour=Pink", schema);
    expect(state.values).toEqual({ flowers: "no" });
  });

  it("reads the animals kind and rows view", () => {
    const state = parseDescribeState("kind=animals&body.type=Bird&view=rows", schema);
    expect(state).toEqual({ kind: "animals", values: { "body.type": "Bird" }, view: "rows" });
  });
});

describe("matchSpecies", () => {
  const species = [sp("a", "Alpha"), sp("b", "Beta"), sp("c", "Gamma")];
  const table: Record<string, SpeciesTraits> = {
    a: { "leaf.shape": "Ovate", "flowers.colour": "Pink" },
    b: { "leaf.shape": "Ovate" },
    c: { "leaf.shape": "Linear" },
  };

  it("returns nothing when nothing is chosen", () => {
    expect(matchSpecies(species, table, {})).toEqual([]);
  });

  it("ranks by matched traits, ties by name, and drops species with no match", () => {
    const result = matchSpecies(species, table, { "leaf.shape": "Ovate", "flowers.colour": "Pink" });
    expect(result.map((m) => [m.species.slug, m.matched, m.total])).toEqual([
      ["a", 2, 2],
      ["b", 1, 2],
    ]);
  });
});
