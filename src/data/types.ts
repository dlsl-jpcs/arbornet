export type Kind = "plants" | "animals";

/** Taxonomic ranks below the kingdom. `top` is Division for plants and Phylum for animals. */
export type RankKey = "top" | "class" | "order" | "family" | "genus";
export type Taxonomy = Record<RankKey, string>;

export type Species = {
  slug: string;
  commonName: string;
  scientificName: string;
  kind: Kind;
  taxonomy: Taxonomy;
  /** Photo width ÷ height; the grid sizes cards from this before the image loads. */
  photoAspect: number;
};

/** A group in the taxonomic tree (e.g. the order Fabales), as shown on a card. */
export type Taxon = {
  rank: RankKey;
  name: string;
  commonName?: string;
  /** Names from the top rank down to and including this taxon. */
  path: string[];
  speciesCount: number;
  childCount: number;
  aspect: number;
};

/** One quarter of the Arboretum map: north-west, north-east, south-west, south-east. */
export type QuadrantId = "nw" | "ne" | "sw" | "se";

export type Quadrant = {
  id: QuadrantId;
  name: string;
  blurb: string;
  /** Species recorded in this quadrant, sorted by common name. */
  species: Species[];
};

export type Post = {
  slug: string;
  tag: string;
  /** ISO date, e.g. "2026-12-03" */
  date: string;
  title: string;
  excerpt: string;
  /** Full text, one string per paragraph. */
  body: string[];
  /** Header/thumbnail image. Omit for a text-only post. `src` unset renders a placeholder. */
  cover?: PostCover;
};

export type PostCover = { kind: "plant" | "animal"; src?: string; alt?: string };

export type Publication = {
  slug: string;
  title: string;
  /** e.g. "Thesis", "Journal article" */
  type: string;
  year: number;
  authors: string[];
  /** One string per paragraph. */
  abstract: string[];
  /** Link to the full paper elsewhere, when one exists. */
  url?: string;
  /** Downloadable PDF, e.g. "/publications/soil-health-under-narra.pdf" (file lives in /public). */
  pdf?: string;
  /** One-line takeaway shown as a "did you know" fact. */
  fact: string;
};

export type HomeStats = { total: number; plants: number; animals: number };

export type ContactInfo = {
  address: string;
  directionsUrl: string;
  email: string;
  hours: string;
  socials: { label: string; href: string; icon: "facebook" | "instagram" }[];
};

export type KindAnalytics = {
  total: number;
  groupLabel: string;
  groups: { name: string; count: number }[];
  status: { label: string; count: number }[];
};

export type ContactInput ={ name: string; email: string; message: string };
