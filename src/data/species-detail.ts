import "server-only";

/**
 * Placeholder detail records for the species page. Server-only: swap `getSpeciesDetail` for the
 * real backend and nothing else changes. Trait values come from the shared trait table in
 * `describe-data.ts` (the same one "search by description" matches on), so a trait is entered once.
 * Status, endemicity and notes are hand-written for a few species (verify them against the
 * Arboretum's records); everything else shows "Not yet documented".
 */
import { getSpeciesTraits, getTraitSchema } from "./describe-data";
import { getAllSpecies } from "./species";
import type { Endemicity, IucnStatus, Kind, MorphSection, Species, SpeciesDetail, SpeciesTraits, TraitSchema } from "./types";

const TBD = "Not yet documented";

/** Page sections per kind. `group` pulls traits from the form schema; `labels` are free-text rows. */
const SECTIONS: Record<Kind, { title: string; group?: string; labels?: string[] }[]> = {
  plants: [
    { title: "Leaves", group: "leaf" },
    { title: "Bark", labels: ["Colour", "Texture"] },
    { title: "Flowers", group: "flowers" },
    { title: "Fruit", group: "fruit" },
  ],
  animals: [
    { title: "Body", group: "body" },
    { title: "Colouring", group: "colouring" },
    { title: "Habitat", group: "habitat" },
    { title: "Diet", labels: ["Main food", "Feeding"] },
  ],
};

const GALLERY: Record<Kind, string[]> = {
  plants: ["Fruit", "Bark", "Flower"],
  animals: ["Head", "Markings", "Habitat"],
};

type Override = {
  localName?: string;
  iucn: IucnStatus;
  endemicity: Endemicity;
  /** section title → free-text label → value, for rows that aren't in the trait table */
  text?: Record<string, Record<string, string>>;
  /** section title → "Additional note" */
  notes?: Record<string, string>;
};

const OVERRIDES: Record<string, Override> = {
  narra: {
    iucn: "Endangered",
    endemicity: "Native",
    notes: { Leaves: "Compound leaves with 5–11 leaflets; leaflets glossy above, tip abruptly pointed." },
  },
  banaba: {
    iucn: "Least Concern",
    endemicity: "Native",
    notes: { Leaves: "Large, leathery leaves that turn orange-red before they fall." },
  },
  "philippine-bulbul": {
    iucn: "Least Concern",
    endemicity: "Endemic",
    text: { Diet: { "Main food": "Fruit and insects", Feeding: "Forages in the canopy, often in small groups" } },
  },
};

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

function buildSections(kind: Kind, schema: TraitSchema, traits: SpeciesTraits, o?: Override): MorphSection[] {
  return SECTIONS[kind].map(({ title, group, labels }) => {
    const note = o?.notes?.[title];
    const g = group ? schema[kind].find((x) => x.id === group) : undefined;
    if (g) {
      const rows = g.fields.map((f) => ({ label: f.label, value: traits[`${g.id}.${f.id}`] ?? TBD }));
      if (g.presence) rows.unshift({ label: "Present", value: traits[g.id] ? cap(traits[g.id]) : TBD });
      return { title, traits: rows, note };
    }
    return { title, traits: (labels ?? []).map((label) => ({ label, value: o?.text?.[title]?.[label] ?? TBD })), note };
  });
}

export async function getSpeciesDetail(slug: string): Promise<{ species: Species; detail: SpeciesDetail } | undefined> {
  const species = (await getAllSpecies()).find((s) => s.slug === slug);
  if (!species) return undefined;
  const [schema, traits] = await Promise.all([getTraitSchema(), getSpeciesTraits(slug)]);
  const o = OVERRIDES[slug];
  return {
    species,
    detail: {
      localName: o?.localName,
      iucn: o?.iucn ?? "Not Evaluated",
      endemicity: o?.endemicity ?? "Native",
      gallery: GALLERY[species.kind].map((label) => ({ label })),
      sections: buildSections(species.kind, schema, traits, o),
    },
  };
}
