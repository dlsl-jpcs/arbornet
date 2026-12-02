import "server-only";

/**
 * Placeholder data for "search by description". Server-only: swap these bodies for the backend.
 *  - `SCHEMA` is the form definition the admin panel will edit (groups → dropdowns → options).
 *  - `TRAITS` holds recorded trait values per species, keyed to the schema. Only a handful of
 *    species have entries; verify them against the Arboretum's records before relying on them.
 * The species page reads the same table, so a trait is entered once.
 */
import type { SpeciesTraits, TraitSchema } from "./types";

const SCHEMA: TraitSchema = {
  plants: [
    {
      id: "leaf",
      label: "Leaf",
      fields: [
        { id: "shape", label: "Shape", options: ["Ovate", "Elliptic", "Lanceolate", "Obovate", "Oblong", "Linear"] },
        { id: "margin", label: "Margin", options: ["Entire", "Serrate", "Lobed", "Wavy"] },
        { id: "venation", label: "Venation", options: ["Pinnate", "Palmate", "Parallel"] },
        { id: "arrangement", label: "Arrangement", options: ["Alternate", "Opposite", "Whorled"] },
        { id: "division", label: "Division", options: ["Simple", "Pinnate", "Bipinnate", "Palmate"] },
      ],
    },
    {
      id: "flowers",
      label: "Flowers",
      presence: true,
      fields: [
        { id: "inflorescence", label: "Inflorescence", options: ["Solitary", "Raceme", "Panicle", "Spike", "Head", "Cluster"] },
        { id: "symmetry", label: "Symmetry", options: ["Radial", "Bilateral"] },
        { id: "colour", label: "Colour", options: ["White", "Yellow", "Orange", "Red", "Pink", "Purple"] },
      ],
    },
    {
      id: "fruit",
      label: "Fruit",
      fields: [
        { id: "type", label: "Type", options: ["Berry", "Pod", "Capsule", "Drupe", "Nut"] },
        { id: "colour", label: "Colour", options: ["Green", "Yellow", "Brown", "Red", "Purple", "Black"] },
      ],
    },
  ],
  animals: [
    {
      id: "body",
      label: "Body",
      fields: [
        { id: "type", label: "Body type", options: ["Bird", "Butterfly or moth", "Other insect", "Reptile", "Mammal", "Amphibian"] },
        { id: "size", label: "Size", options: ["Tiny (under 10 cm)", "Small (10–30 cm)", "Medium (30–60 cm)", "Large (over 60 cm)"] },
      ],
    },
    {
      id: "colouring",
      label: "Colouring",
      fields: [
        { id: "main", label: "Main colour", options: ["Black", "Brown", "Grey", "White", "Yellow", "Red", "Green", "Blue"] },
        { id: "markings", label: "Markings", options: ["Plain", "Streaked", "Spotted", "Banded"] },
      ],
    },
    {
      id: "habitat",
      label: "Habitat",
      fields: [
        { id: "where", label: "Where seen", options: ["Canopy", "Ground", "Water edge", "Open sky", "Near buildings"] },
        { id: "active", label: "Active", options: ["Day", "Night", "Day and night"] },
      ],
    },
  ],
};

const TRAITS: Record<string, SpeciesTraits> = {
  narra: {
    "leaf.shape": "Ovate", "leaf.margin": "Entire", "leaf.venation": "Pinnate", "leaf.arrangement": "Alternate", "leaf.division": "Pinnate",
    flowers: "yes", "flowers.inflorescence": "Panicle", "flowers.symmetry": "Bilateral", "flowers.colour": "Yellow",
    "fruit.type": "Pod", "fruit.colour": "Brown",
  },
  banaba: {
    "leaf.shape": "Elliptic", "leaf.margin": "Entire", "leaf.venation": "Pinnate", "leaf.arrangement": "Opposite", "leaf.division": "Simple",
    flowers: "yes", "flowers.inflorescence": "Panicle", "flowers.symmetry": "Radial", "flowers.colour": "Pink",
    "fruit.type": "Capsule", "fruit.colour": "Brown",
  },
  "rain-tree": {
    "leaf.margin": "Entire", "leaf.venation": "Pinnate", "leaf.arrangement": "Alternate", "leaf.division": "Bipinnate",
    flowers: "yes", "flowers.inflorescence": "Head", "flowers.symmetry": "Radial", "flowers.colour": "Pink",
    "fruit.type": "Pod", "fruit.colour": "Brown",
  },
  "fire-tree": {
    "leaf.margin": "Entire", "leaf.venation": "Pinnate", "leaf.arrangement": "Alternate", "leaf.division": "Bipinnate",
    flowers: "yes", "flowers.inflorescence": "Raceme", "flowers.symmetry": "Bilateral", "flowers.colour": "Red",
    "fruit.type": "Pod", "fruit.colour": "Brown",
  },
  "golden-shower": {
    "leaf.shape": "Ovate", "leaf.margin": "Entire", "leaf.venation": "Pinnate", "leaf.arrangement": "Alternate", "leaf.division": "Pinnate",
    flowers: "yes", "flowers.inflorescence": "Raceme", "flowers.colour": "Yellow",
    "fruit.type": "Pod", "fruit.colour": "Brown",
  },
  kapok: {
    "leaf.margin": "Entire", "leaf.arrangement": "Alternate", "leaf.division": "Palmate",
    flowers: "yes", "flowers.inflorescence": "Cluster", "flowers.symmetry": "Radial", "flowers.colour": "White",
    "fruit.type": "Capsule", "fruit.colour": "Brown",
  },
  "ipil-ipil": {
    "leaf.margin": "Entire", "leaf.venation": "Pinnate", "leaf.arrangement": "Alternate", "leaf.division": "Bipinnate",
    flowers: "yes", "flowers.inflorescence": "Head", "flowers.symmetry": "Radial", "flowers.colour": "White",
    "fruit.type": "Pod", "fruit.colour": "Brown",
  },
  mahogany: {
    "leaf.margin": "Entire", "leaf.venation": "Pinnate", "leaf.arrangement": "Alternate", "leaf.division": "Pinnate",
    flowers: "yes", "flowers.inflorescence": "Panicle", "flowers.symmetry": "Radial", "flowers.colour": "White",
    "fruit.type": "Capsule", "fruit.colour": "Brown",
  },
  bayabas: {
    "leaf.shape": "Elliptic", "leaf.margin": "Entire", "leaf.venation": "Pinnate", "leaf.arrangement": "Opposite", "leaf.division": "Simple",
    flowers: "yes", "flowers.inflorescence": "Solitary", "flowers.symmetry": "Radial", "flowers.colour": "White",
    "fruit.type": "Berry", "fruit.colour": "Green",
  },
  duhat: {
    "leaf.shape": "Elliptic", "leaf.margin": "Entire", "leaf.venation": "Pinnate", "leaf.arrangement": "Opposite", "leaf.division": "Simple",
    flowers: "yes", "flowers.inflorescence": "Panicle", "flowers.symmetry": "Radial", "flowers.colour": "White",
    "fruit.type": "Berry", "fruit.colour": "Purple",
  },
  "philippine-bulbul": {
    "body.type": "Bird", "body.size": "Small (10–30 cm)", "colouring.main": "Brown", "colouring.markings": "Streaked",
    "habitat.where": "Canopy", "habitat.active": "Day",
  },
  "common-rose": {
    "body.type": "Butterfly or moth", "body.size": "Tiny (under 10 cm)", "colouring.main": "Black", "colouring.markings": "Spotted",
    "habitat.where": "Open sky", "habitat.active": "Day",
  },
};

export async function getTraitSchema(): Promise<TraitSchema> {
  return SCHEMA;
}

/** Recorded traits for every species that has any, keyed by slug. */
export async function getTraitTable(): Promise<Record<string, SpeciesTraits>> {
  return TRAITS;
}

export async function getSpeciesTraits(slug: string): Promise<SpeciesTraits> {
  return TRAITS[slug] ?? {};
}
