/**
 * Builds the species page's "Morphological characteristics" sections. Pure and client-safe so the
 * public page (server) and the admin preview (client) render from the same logic.
 */
import { TREE_FORMS } from "./tree-forms";
import type { AdminSpecies, Kind, MorphSection, SpeciesDetail, SpeciesTraits, TraitSchema } from "./types";

export const TBD = "Not yet documented";

/** Page sections per kind. `group` pulls traits from the form schema; `labels` are free-text rows. */
export const SECTIONS: Record<Kind, { title: string; group?: string; labels?: string[] }[]> = {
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

/** Close-up thumbnails shown beside the main photo. */
export const GALLERY: Record<Kind, string[]> = {
  plants: ["Fruit", "Bark", "Flower"],
  animals: ["Head", "Markings", "Habitat"],
};

export type SectionExtras = {
  notes?: Record<string, string>;
  text?: Record<string, Record<string, string>>;
};

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export function buildSections(kind: Kind, schema: TraitSchema, traits: SpeciesTraits, extras: SectionExtras = {}): MorphSection[] {
  return SECTIONS[kind].map(({ title, group, labels }) => {
    const note = extras.notes?.[title]?.trim() || undefined;
    const g = group ? schema[kind].find((x) => x.id === group) : undefined;
    if (g) {
      const rows = g.fields.map((f) => ({ label: f.label, value: traits[`${g.id}.${f.id}`] ?? TBD }));
      if (g.presence) rows.unshift({ label: "Present", value: traits[g.id] ? cap(traits[g.id]) : TBD });
      return { title, traits: rows, note };
    }
    return {
      title,
      traits: (labels ?? []).map((label) => ({ label, value: extras.text?.[title]?.[label]?.trim() || TBD })),
      note,
    };
  });
}

/** The public-page detail for an admin record. `urls` maps uploaded file ids to displayable URLs. */
export function toDetail(s: AdminSpecies, schema: TraitSchema, urls: Record<string, string> = {}): SpeciesDetail {
  return {
    localName: s.localName?.trim() || undefined,
    iucn: s.iucn,
    endemicity: s.endemicity,
    gallery: GALLERY[s.kind].map((label) => ({ label, src: s.photos.parts[label] ? urls[s.photos.parts[label]] : undefined })),
    sections: buildSections(s.kind, schema, s.traits, s),
    photo: s.photos.main ? urls[s.photos.main] : undefined,
    model: s.model?.trim() || undefined,
    tree: TREE_FORMS[s.slug],
  };
}
