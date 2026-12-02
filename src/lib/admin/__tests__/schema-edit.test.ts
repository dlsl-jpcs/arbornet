import type { AdminSpecies, TraitSchema } from "@/data/types";
import { buildSchema, computeImpact, toDraft, validateDraft } from "../schema-edit";

const schema: TraitSchema = {
  plants: [
    { id: "leaf", label: "Leaf", fields: [{ id: "shape", label: "Shape", options: ["Ovate", "Linear"] }] },
    { id: "flowers", label: "Flowers", presence: true, fields: [{ id: "colour", label: "Colour", options: ["Yellow", "Pink"] }] },
  ],
  animals: [{ id: "body", label: "Body", fields: [{ id: "type", label: "Body type", options: ["Bird"] }] }],
};

const sp = (slug: string, traits: Record<string, string>): AdminSpecies => ({
  slug,
  commonName: slug,
  scientificName: slug,
  kind: "plants",
  taxonomy: { top: "T", class: "C", order: "O", family: "F", genus: "G" },
  photoAspect: 1,
  iucn: "Not Evaluated",
  endemicity: "Native",
  traits,
  notes: {},
  text: {},
  photos: { parts: {} },
  updatedAt: "",
});

describe("buildSchema", () => {
  it("round-trips an untouched draft", () => {
    expect(buildSchema(toDraft(schema))).toEqual(schema);
  });

  it("gives new groups and fields an id made from their label, avoiding clashes", () => {
    const d = toDraft(schema);
    d.plants.push({ uid: "g", id: null, label: "Flowers!", presence: false, fields: [] });
    d.plants[0].fields.push({ uid: "f", id: null, label: "Shape", options: [] });
    const built = buildSchema(d);
    expect(built.plants[2].id).toBe("flowers-2");
    expect(built.plants[0].fields[1].id).toBe("shape-2");
  });
});

describe("computeImpact", () => {
  const species = [
    sp("a", { "leaf.shape": "Ovate", flowers: "yes", "flowers.colour": "Pink" }),
    sp("b", { "leaf.shape": "Linear" }),
    sp("c", {}),
  ];

  it("changes nothing for an untouched draft", () => {
    expect(computeImpact(species, toDraft(schema))).toEqual({ species: [], renamed: 0, cleared: 0 });
  });

  it("renames values when an option is renamed", () => {
    const d = toDraft(schema);
    d.plants[0].fields[0].options[0].value = "Egg-shaped";
    const r = computeImpact(species, d);
    expect(r.renamed).toBe(1);
    expect(r.cleared).toBe(0);
    expect(r.species.map((s) => [s.slug, s.traits["leaf.shape"]])).toEqual([["a", "Egg-shaped"]]);
  });

  it("clears values when an option is deleted", () => {
    const d = toDraft(schema);
    d.plants[0].fields[0].options.splice(1, 1);
    const r = computeImpact(species, d);
    expect(r.cleared).toBe(1);
    expect(r.species.map((s) => s.slug)).toEqual(["b"]);
    expect(r.species[0].traits).toEqual({});
  });

  it("clears a whole group's values, including its presence key, when the group is deleted", () => {
    const d = toDraft(schema);
    d.plants.splice(1, 1);
    const r = computeImpact(species, d);
    expect(r.cleared).toBe(2);
    expect(r.species[0].traits).toEqual({ "leaf.shape": "Ovate" });
  });

  it("clears the presence answer when a group stops asking 'Present?'", () => {
    const d = toDraft(schema);
    d.plants[1].presence = false;
    const r = computeImpact(species, d);
    expect(r.species[0].traits).toEqual({ "leaf.shape": "Ovate", "flowers.colour": "Pink" });
    expect(r.cleared).toBe(1);
  });

  it("keeps values when only labels change (ids are stable)", () => {
    const d = toDraft(schema);
    d.plants[0].label = "Leaves";
    d.plants[0].fields[0].label = "Outline";
    expect(computeImpact(species, d).species).toEqual([]);
  });
});

describe("validateDraft", () => {
  it("accepts the starting schema", () => {
    expect(validateDraft(toDraft(schema))).toEqual([]);
  });

  it("reports empty names, empty/duplicate options, and empty dropdowns", () => {
    const d = toDraft(schema);
    d.plants[0].label = " ";
    d.plants[0].fields[0].options[1].value = "ovate";
    d.plants[1].fields[0].options = [];
    const problems = validateDraft(d);
    expect(problems.some((p) => /group 1 needs a name/.test(p))).toBe(true);
    expect(problems.some((p) => /appears twice/.test(p))).toBe(true);
    expect(problems.some((p) => /add at least one option/.test(p))).toBe(true);
  });
});
