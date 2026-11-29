import "server-only";

/**
 * Placeholder data for the home page. Server-only: every function is async and typed,
 * so swapping in the real backend means changing only these bodies.
 */
import type { ContactInfo, HomeStats, Kind, KindAnalytics, Post, Species } from "./types";

export async function getSpeciesAnalytics(): Promise<Record<Kind, KindAnalytics>> {
  return {
    plants: {
      total: 86,
      groupLabel: "By family",
      groups: [
        { name: "Fabaceae", count: 14 },
        { name: "Moraceae", count: 11 },
        { name: "Lamiaceae", count: 8 },
        { name: "Lythraceae", count: 6 },
        { name: "Other families", count: 47 },
      ],
      status: [
        { label: "Least concern", count: 61 },
        { label: "Vulnerable", count: 9 },
        { label: "Endangered", count: 3 },
        { label: "Not assessed", count: 13 },
      ],
    },
    animals: {
      total: 42,
      groupLabel: "By class",
      groups: [
        { name: "Birds", count: 21 },
        { name: "Insects", count: 12 },
        { name: "Reptiles", count: 5 },
        { name: "Mammals", count: 3 },
        { name: "Amphibians", count: 1 },
      ],
      status: [
        { label: "Least concern", count: 35 },
        { label: "Near threatened", count: 4 },
        { label: "Not assessed", count: 3 },
      ],
    },
  };
}

const FEATURED: Record<Kind, Species[]> = {
  plants: [
    { slug: "narra", commonName: "Narra", scientificName: "Pterocarpus indicus", kind: "plants" },
    { slug: "banaba", commonName: "Banaba", scientificName: "Lagerstroemia speciosa", kind: "plants" },
    { slug: "molave", commonName: "Molave", scientificName: "Vitex parviflora", kind: "plants" },
  ],
  animals: [
    { slug: "philippine-bulbul", commonName: "Philippine bulbul", scientificName: "Hypsipetes philippinus", kind: "animals" },
    { slug: "philippine-pied-fantail", commonName: "Philippine pied fantail", scientificName: "Rhipidura nigritorquis", kind: "animals" },
    { slug: "common-rose", commonName: "Common rose", scientificName: "Pachliopta aristolochiae", kind: "animals" },
  ],
};

const POSTS: Post[] = [
  {
    slug: "tree-planting-drive-january",
    tag: "Announcement",
    date: "2026-12-03",
    title: "Tree-planting drive returns to the Arboretum this January",
    excerpt:
      "Volunteers from every college can help restore the eastern trail with native seedlings. Sign-ups open next week at the Arboretum office.",
    coverKind: "plant",
  },
  {
    slug: "night-walk-owls-and-frogs",
    tag: "Event",
    date: "2026-11-21",
    title: "Night walk: listening for the Arboretum's owls and frogs",
    excerpt:
      "Join biology students on a guided after-dark walk along the creek trail. Bring a flashlight with a red filter.",
    coverKind: "animal",
  },
  {
    slug: "three-new-butterfly-species",
    tag: "Field notes",
    date: "2026-11-09",
    title: "Three new butterfly species recorded near the eastern trail",
    excerpt:
      "Volunteers logged the sightings during October's survey; photos and IDs are now on each species page.",
    coverKind: "animal",
  },
  {
    slug: "thesis-spotlight-soil-health",
    tag: "Research",
    date: "2026-10-28",
    title: "Thesis spotlight: soil health under the Arboretum's narra trees",
    excerpt: "A summary of this year's environmental science thesis on leaf litter and soil microbes.",
    coverKind: "plant",
  },
];

export async function getHomeStats(): Promise<HomeStats> {
  return { total: 128, plants: 86, animals: 42 };
}

export async function getFeaturedSpecies(): Promise<Record<Kind, Species[]>> {
  return FEATURED;
}

export async function getLatestPosts(limit = 6): Promise<Post[]> {
  return POSTS.slice(0, limit);
}

export async function getContactInfo(): Promise<ContactInfo> {
  const address = "Arboretum Office, De La Salle Lipa, Lipa City, Batangas";
  return {
    address,
    directionsUrl: `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent("De La Salle Lipa, Lipa City, Batangas")}`,
    email: "arboretum@dlsl.edu.ph",
    hours: "Mon – Fri · 8:00 AM – 5:00 PM",
    socials: [
      { label: "Facebook", href: "#", icon: "facebook" },
      { label: "Instagram", href: "#", icon: "instagram" },
    ],
  };
}

