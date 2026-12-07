/**
 * Schematic 3D tree shapes for the species page. Pure and client-safe, so the public page and the
 * admin preview draw the same tree. Proportions and colours are approximate, from general
 * descriptions of each species; check them against the Arboretum's records.
 */
import type { TreeForm, TreePartId } from "./types";

export const TREE_FORMS: Record<string, TreeForm> = {
  narra: {
    height: 30,
    crownWidth: 26,
    crownDepth: 0.45,
    crownShape: "umbrella",
    trunkGirth: 1.2,
    buttress: true,
    barkColour: "#7d6a58",
    leafColour: "#4f7a3a",
    flowers: { colour: "#e6b422" },
    fruit: { kind: "disc-pod", colour: "#a58a4c" },
  },
  almaciga: {
    height: 45,
    crownWidth: 14,
    crownDepth: 0.55,
    crownShape: "conical",
    trunkGirth: 1.4,
    barkColour: "#a39d93",
    leafColour: "#2f5a3a",
    fruit: { kind: "cone", colour: "#7a6040" },
  },
  molave: {
    height: 20,
    crownWidth: 14,
    crownDepth: 0.55,
    crownShape: "irregular",
    trunkGirth: 0.7,
    barkColour: "#9c8f7a",
    leafColour: "#5d7f41",
    flowers: { colour: "#8f86c9" },
    fruit: { kind: "drupe", colour: "#2e2a2b" },
  },
  "white-lauan": {
    height: 45,
    crownWidth: 20,
    crownDepth: 0.35,
    crownShape: "umbrella",
    trunkGirth: 1.3,
    buttress: true,
    barkColour: "#8a8273",
    leafColour: "#4b6b37",
    flowers: { colour: "#efe3b0" },
    fruit: { kind: "winged-nut", colour: "#9a6b3f" },
  },
  banaba: {
    height: 15,
    crownWidth: 12,
    crownDepth: 0.6,
    crownShape: "round",
    trunkGirth: 0.5,
    barkColour: "#b3a896",
    leafColour: "#3f6e35",
    flowers: { colour: "#c77fb8" },
    fruit: { kind: "capsule", colour: "#6b4f33" },
  },
};

/** The morphology section each part opens. */
export const PART_SECTION: Record<TreePartId, string> = {
  leaves: "Leaves",
  trunk: "Bark",
  flowers: "Flowers",
  fruit: "Fruit",
};

/** The parts a tree has, in display order, with their button labels. */
export function treeParts(form: TreeForm): { id: TreePartId; label: string }[] {
  const parts: { id: TreePartId; label: string }[] = [
    { id: "leaves", label: "Leaves" },
    { id: "trunk", label: "Trunk and bark" },
  ];
  if (form.flowers) parts.push({ id: "flowers", label: "Flowers" });
  if (form.fruit) parts.push({ id: "fruit", label: form.fruit.kind === "cone" ? "Cones" : "Fruit" });
  return parts;
}
