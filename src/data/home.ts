import "server-only";

/**
 * Placeholder data for the home page. Server-only: every function is async and typed,
 * so swapping in the real backend means changing only these bodies.
 */
import { getAllSpecies } from "./species";
import type { ContactInfo, HomeStats, Kind, KindAnalytics, Post, Publication, Species } from "./types";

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

const FEATURED_SLUGS: Record<Kind, string[]> = {
  plants: ["narra", "banaba", "molave"],
  animals: ["philippine-bulbul", "philippine-pied-fantail", "common-rose"],
};

const POSTS: Post[] = [
  {
    slug: "tree-planting-drive-january",
    tag: "Announcement",
    date: "2026-12-03",
    title: "Tree-planting drive returns to the Arboretum this January",
    excerpt:
      "Volunteers from every college can help restore the eastern trail with native seedlings. Sign-ups open next week at the Arboretum office.",
    body: [
      "Volunteers from every college can help restore the eastern trail with native seedlings this January.",
      "Sign-ups open next week at the Arboretum office. Wear closed shoes and bring a water bottle; tools and seedlings are provided.",
    ],
    cover: { kind: "plant" },
  },
  {
    slug: "exam-week-opening-hours",
    tag: "Announcement",
    date: "2026-11-27",
    title: "Arboretum opening hours during exam week",
    excerpt: "The trails stay open, but the Arboretum office closes at 3 PM from December 8 to 12.",
    body: [
      "The trails stay open as usual, but the Arboretum office closes at 3 PM from December 8 to 12.",
      "For guided walks or species ID help during that week, send us a message through the contact form and we will arrange a time.",
    ],
  },
  {
    slug: "night-walk-owls-and-frogs",
    tag: "Event",
    date: "2026-11-21",
    title: "Night walk: listening for the Arboretum's owls and frogs",
    excerpt:
      "Join biology students on a guided after-dark walk along the creek trail. Bring a flashlight with a red filter.",
    body: [
      "Join biology students on a guided after-dark walk along the creek trail to listen for the Arboretum's owls and frogs.",
      "Bring a flashlight with a red filter; white light scares the animals away. The walk lasts about an hour and starts at the main gate.",
    ],
    cover: { kind: "animal" },
  },
  {
    slug: "three-new-butterfly-species",
    tag: "Field notes",
    date: "2026-11-09",
    title: "Three new butterfly species recorded near the eastern trail",
    excerpt:
      "Volunteers logged the sightings during October's survey; photos and IDs are now on each species page.",
    body: [
      "Volunteers logged three butterfly species new to the Arboretum checklist during October's survey near the eastern trail.",
      "Photos and identifications are now on each species page.",
    ],
    cover: { kind: "animal" },
  },
  {
    slug: "thesis-spotlight-soil-health",
    tag: "Research",
    date: "2026-10-28",
    title: "Thesis spotlight: soil health under the Arboretum's narra trees",
    excerpt: "A summary of this year's environmental science thesis on leaf litter and soil microbes.",
    body: [
      "A summary of this year's environmental science thesis on leaf litter and soil microbes under the Arboretum's narra trees.",
    ],
    cover: { kind: "plant" },
  },
  {
    slug: "volunteer-orientation-schedule",
    tag: "Event",
    date: "2026-10-15",
    title: "Volunteer orientation schedule for the new semester",
    excerpt: "Two short orientations cover trail safety, how to log a sighting, and how to photograph species for the records.",
    body: [
      "Two short orientations cover trail safety, how to log a sighting, and how to photograph species for the records.",
      "Everyone who wants to help with surveys should attend one session; there is no sign-up needed, just come to the Arboretum office.",
    ],
  },
];

// Placeholder entries until the publications section has real data.
const PUBLICATIONS: Publication[] = [
  {
    slug: "soil-health-under-narra",
    title: "Leaf litter and soil microbes under the Arboretum's narra trees",
    type: "Thesis",
    year: 2026,
    authors: ["Arboretum Research Team"],
    abstract: [
      "This thesis compares leaf litter and soil microbial activity beneath narra canopies with open ground elsewhere in the Arboretum.",
      "Soil under the canopies held more microbial activity than the open ground nearby, suggesting that narra litter plays a part in how the Arboretum's soils stay fertile.",
    ],
    fact: "Soil beneath narra canopies held more microbial activity than open ground nearby.",
  },
  {
    slug: "butterfly-checklist-eastern-trail",
    title: "A butterfly checklist for the eastern trail",
    type: "Field survey",
    year: 2026,
    authors: ["Arboretum Research Team"],
    abstract: [
      "Volunteers surveyed butterflies along the eastern trail through a full season and compiled a checklist with photographs.",
      "The survey added three species to the Arboretum's records.",
    ],
    fact: "Volunteer surveys along the eastern trail added three butterfly species to the Arboretum checklist in a single season.",
  },
  {
    slug: "night-calls-owls-frogs",
    title: "Night-time calls of owls and frogs along the creek trail",
    type: "Field survey",
    year: 2025,
    authors: ["Arboretum Research Team"],
    abstract: [
      "Recorders placed along the creek trail captured after-dark calls of owls and frogs over several weeks.",
      "Most frog calls peaked in the first two hours after dark.",
    ],
    fact: "Most frog calls along the creek trail peak in the first two hours after dark.",
  },
  {
    slug: "native-seedling-survival",
    title: "Survival of native seedlings in restoration plots",
    type: "Journal article",
    year: 2025,
    authors: ["Arboretum Research Team"],
    abstract: [
      "Native seedlings were planted in restoration plots at different points in the year and followed for survival.",
      "Seedlings planted at the start of the rainy season survived far better than those planted late.",
    ],
    fact: "Seedlings planted at the start of the rainy season survived far better than those planted late.",
  },
];

/** Newest first. */
export async function getAllPublications(): Promise<Publication[]> {
  return [...PUBLICATIONS].sort((a, b) => b.year - a.year);
}

export async function getPublicationBySlug(slug: string): Promise<Publication | undefined> {
  return PUBLICATIONS.find((p) => p.slug === slug);
}

export async function getHomeStats(): Promise<HomeStats> {
  return { total: 128, plants: 86, animals: 42 };
}

export async function getFeaturedSpecies(): Promise<Record<Kind, Species[]>> {
  const all = await getAllSpecies();
  const pick = (kind: Kind) => FEATURED_SLUGS[kind].flatMap((slug) => all.filter((s) => s.slug === slug));
  return { plants: pick("plants"), animals: pick("animals") };
}

/** Newest first. */
function byNewest(): Post[] {
  return [...POSTS].sort((a, b) => b.date.localeCompare(a.date));
}

export async function getLatestPosts(limit = 6): Promise<Post[]> {
  return byNewest().slice(0, limit);
}

export async function getAllPosts(): Promise<Post[]> {
  return byNewest();
}

export async function getPostBySlug(slug: string): Promise<Post | undefined> {
  return POSTS.find((p) => p.slug === slug);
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

