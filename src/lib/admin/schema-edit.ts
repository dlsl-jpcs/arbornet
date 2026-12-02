/**
 * Pure logic behind the trait form editor. The editor works on a "draft" where every option
 * remembers the value it started as (`orig`), so renames can be told apart from delete+add and
 * species trait values can be carried over (renamed) or cleared (deleted) when the schema is saved.
 */
import type { AdminSpecies, Kind, TraitSchema } from "@/data/types";
import { slugify } from "./validate";

export type DraftOption = { uid: string; orig: string | null; value: string };
export type DraftField = { uid: string; id: string | null; label: string; options: DraftOption[] };
export type DraftGroup = { uid: string; id: string | null; label: string; presence: boolean; fields: DraftField[] };
export type DraftSchema = Record<Kind, DraftGroup[]>;

let counter = 0;
export const uid = () => `u${++counter}`;

export function toDraft(schema: TraitSchema): DraftSchema {
  const conv = (groups: TraitSchema[Kind]): DraftGroup[] =>
    groups.map((g) => ({
      uid: uid(),
      id: g.id,
      label: g.label,
      presence: Boolean(g.presence),
      fields: g.fields.map((f) => ({
        uid: uid(),
        id: f.id,
        label: f.label,
        options: f.options.map((o) => ({ uid: uid(), orig: o, value: o })),
      })),
    }));
  return { plants: conv(schema.plants), animals: conv(schema.animals) };
}

function uniqueId(label: string, taken: Set<string>, fallback: string): string {
  const base = slugify(label) || fallback;
  let id = base;
  for (let n = 2; taken.has(id); n++) id = `${base}-${n}`;
  taken.add(id);
  return id;
}

/** The schema the public form uses. New groups/fields get a stable id made from their label. */
export function buildSchema(draft: DraftSchema): TraitSchema {
  const conv = (groups: DraftGroup[]) => {
    const groupIds = new Set(groups.map((g) => g.id).filter((x): x is string => Boolean(x)));
    return groups.map((g) => {
      const gid = g.id ?? uniqueId(g.label, groupIds, "group");
      const fieldIds = new Set(g.fields.map((f) => f.id).filter((x): x is string => Boolean(x)));
      return {
        id: gid,
        label: g.label.trim(),
        ...(g.presence ? { presence: true } : {}),
        fields: g.fields.map((f) => ({
          id: f.id ?? uniqueId(f.label, fieldIds, "field"),
          label: f.label.trim(),
          options: f.options.map((o) => o.value.trim()),
        })),
      };
    });
  };
  return { plants: conv(draft.plants), animals: conv(draft.animals) };
}

/** Every problem that stops the schema being saved, as human-readable lines. */
export function validateDraft(draft: DraftSchema): string[] {
  const problems: string[] = [];
  for (const kind of ["plants", "animals"] as const) {
    const where = kind === "plants" ? "Plants" : "Animals";
    const labels = new Set<string>();
    draft[kind].forEach((g, gi) => {
      const gname = g.label.trim();
      if (!gname) problems.push(`${where}: group ${gi + 1} needs a name.`);
      else if (labels.has(gname.toLowerCase())) problems.push(`${where}: two groups are called "${gname}".`);
      labels.add(gname.toLowerCase());
      if (g.fields.length === 0) problems.push(`${where} › ${gname || `group ${gi + 1}`}: add at least one dropdown.`);
      const fl = new Set<string>();
      g.fields.forEach((f, fi) => {
        const fname = f.label.trim();
        const at = `${where} › ${gname || `group ${gi + 1}`} › ${fname || `dropdown ${fi + 1}`}`;
        if (!fname) problems.push(`${at}: needs a name.`);
        else if (fl.has(fname.toLowerCase())) problems.push(`${at}: another dropdown has this name.`);
        fl.add(fname.toLowerCase());
        if (f.options.length === 0) problems.push(`${at}: add at least one option.`);
        const ol = new Set<string>();
        for (const o of f.options) {
          const v = o.value.trim();
          if (!v) problems.push(`${at}: an option is empty.`);
          else if (ol.has(v.toLowerCase())) problems.push(`${at}: "${v}" appears twice.`);
          ol.add(v.toLowerCase());
        }
      });
    });
  }
  return problems;
}

export type Impact = {
  /** Species with at least one changed value. */
  species: AdminSpecies[];
  renamed: number;
  cleared: number;
};

/**
 * Applies a draft schema to species trait values: values whose option was renamed are renamed,
 * values whose option / dropdown / group no longer exists are cleared. Returns only changed species.
 */
export function computeImpact(species: AdminSpecies[], draft: DraftSchema): Impact {
  const changed: AdminSpecies[] = [];
  let renamed = 0;
  let cleared = 0;
  for (const s of species) {
    const groups = draft[s.kind];
    const next: Record<string, string> = {};
    let touched = false;
    for (const [key, value] of Object.entries(s.traits)) {
      const [gid, fid] = key.split(".");
      const group = groups.find((g) => g.id === gid);
      if (!fid) {
        // presence key ("flowers": "yes" | "no")
        if (group?.presence) next[key] = value;
        else {
          touched = true;
          cleared += 1;
        }
        continue;
      }
      const field = group?.fields.find((f) => f.id === fid);
      const option = field?.options.find((o) => o.orig === value);
      if (!field || !option) {
        touched = true;
        cleared += 1;
        continue;
      }
      const newValue = option.value.trim();
      if (newValue !== value) {
        touched = true;
        renamed += 1;
      }
      next[key] = newValue;
    }
    if (touched) changed.push({ ...s, traits: next });
  }
  return { species: changed, renamed, cleared };
}
