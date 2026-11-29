export type Kind = "plants" | "animals";

export type Species = {
  slug: string;
  commonName: string;
  scientificName: string;
  kind: Kind;
};

export type Post = {
  slug: string;
  tag: string;
  /** ISO date, e.g. "2026-12-03" */
  date: string;
  title: string;
  excerpt: string;
  coverKind: "plant" | "animal";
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
