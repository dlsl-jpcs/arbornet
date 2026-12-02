import "server-only";

/** The starting data for the demo admin store, built from the placeholder modules the public site uses. */
import { getTraitSchema, getTraitTable } from "./describe-data";
import { getAllPosts, getAllPublications } from "./home";
import { getAllSpecies } from "./species";
import { OVERRIDES } from "./species-detail";
import type { AdminSeed } from "./types";

const SEEDED_AT = "2026-12-01T00:00:00.000Z";

export async function getAdminSeed(): Promise<AdminSeed> {
  const [species, table, schema, posts, publications] = await Promise.all([
    getAllSpecies(),
    getTraitTable(),
    getTraitSchema(),
    getAllPosts(),
    getAllPublications(),
  ]);
  return {
    species: species.map((s) => {
      const o = OVERRIDES[s.slug];
      return {
        ...s,
        localName: o?.localName,
        iucn: o?.iucn ?? "Not Evaluated",
        endemicity: o?.endemicity ?? "Native",
        traits: table[s.slug] ?? {},
        notes: o?.notes ?? {},
        text: o?.text ?? {},
        photos: { parts: {} },
        updatedAt: SEEDED_AT,
      };
    }),
    schema,
    posts,
    publications,
  };
}
