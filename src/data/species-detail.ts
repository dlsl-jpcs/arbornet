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
import { buildSections, GALLERY, type SectionExtras } from "./species-sections";
import { TREE_FORMS } from "./tree-forms";
import type { Endemicity, IucnStatus, Species, SpeciesDetail } from "./types";

export type Override = SectionExtras & {
  localName?: string;
  iucn: IucnStatus;
  endemicity: Endemicity;
};

export const OVERRIDES: Record<string, Override> = {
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
      tree: TREE_FORMS[slug],
    },
  };
}
