import type { AdminSpecies, TraitSchema } from "@/data/types";

/** How many of the form's traits are recorded for a species (a "Present?" toggle counts as one). */
export function traitCompleteness(s: AdminSpecies, schema: TraitSchema): { done: number; total: number } {
  let done = 0;
  let total = 0;
  for (const g of schema[s.kind]) {
    if (g.presence) {
      total += 1;
      if (s.traits[g.id]) done += 1;
    }
    for (const f of g.fields) {
      total += 1;
      if (s.traits[`${g.id}.${f.id}`]) done += 1;
    }
  }
  return { done, total };
}
