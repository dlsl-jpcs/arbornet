import "server-only";

/**
 * Placeholder map data for the Map page. Server-only: swap this body for the real backend
 * and nothing else changes. Until real sighting locations exist, each species is placed in
 * one quadrant by a hash of its slug, so the split is stable and mixes plants and animals.
 * Recorded counts are placeholders too.
 */
import { getAllSpecies } from "./species";
import type { Quadrant, QuadrantId, QuadrantSpecies } from "./types";

const QUADRANTS: { id: QuadrantId; name: string; blurb: string }[] = [
  { id: "nw", name: "North-west grove", blurb: "Old legume trees and the shaded upper trail." },
  { id: "ne", name: "North-east grove", blurb: "Dipterocarps and the canopy along the ridge." },
  { id: "sw", name: "South-west grove", blurb: "Fruit trees and the clearing by the river." },
  { id: "se", name: "South-east grove", blurb: "Bamboo, ferns and the wetter lowland edge." },
];

/** FNV-1a: a small, stable string hash. */
function hash(text: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

export function quadrantFor(slug: string): QuadrantId {
  return QUADRANTS[hash(slug) % QUADRANTS.length].id;
}

/** Placeholder frequency: how many times a species was recorded, 1 to 48, stable per slug. */
export function countFor(slug: string): number {
  return 1 + (hash(`${slug}:count`) % 48);
}

export async function getMapQuadrants(): Promise<Quadrant[]> {
  const all = await getAllSpecies();
  const byQuadrant = new Map<QuadrantId, QuadrantSpecies[]>(QUADRANTS.map((q) => [q.id, []]));
  for (const s of all) byQuadrant.get(quadrantFor(s.slug))!.push({ ...s, count: countFor(s.slug) });
  return QUADRANTS.map((q) => {
    const species = byQuadrant.get(q.id)!.sort((a, b) => a.commonName.localeCompare(b.commonName));
    return { ...q, species, total: species.reduce((sum, s) => sum + s.count, 0) };
  });
}
