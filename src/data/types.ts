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

/** A species as recorded in one quadrant, with how many times it was recorded there. */
export type QuadrantSpecies = Species & { count: number };

export type Quadrant = {
  id: QuadrantId;
  name: string;
  blurb: string;
  /** Species recorded in this quadrant, sorted by common name. */
  species: QuadrantSpecies[];
  /** Sum of `count` over every species in this quadrant. */
  total: number;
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

export type PostCover = {
  kind: "plant" | "animal";
  src?: string;
  alt?: string;
  /** Admin demo store: id of an uploaded image (see `src/lib/admin/files.ts`). */
  fileId?: string;
};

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
  /** Admin demo store: id of an uploaded PDF (see `src/lib/admin/files.ts`). */
  pdfFileId?: string;
  /** Admin demo store: original file name of the uploaded PDF, for display. */
  pdfName?: string;
  /** One-line takeaway shown as a "did you know" fact. */
  fact: string;
};

export type IucnStatus =
  | "Extinct"
  | "Critically Endangered"
  | "Endangered"
  | "Vulnerable"
  | "Near Threatened"
  | "Least Concern"
  | "Data Deficient"
  | "Not Evaluated";

export type Endemicity = "Native" | "Endemic" | "Exotic";

/** One block of the "Morphological Characteristics" list, e.g. Leaves for plants or Body for animals. */
export type MorphSection = {
  title: string;
  traits: { label: string; value: string }[];
  /** Free-text "Additional note" shown under the traits. */
  note?: string;
};

/** Everything the species page shows beyond the browse-list `Species` record. */
export type SpeciesDetail = {
  /** Local-language name shown next to the common name, e.g. "Mangga". */
  localName?: string;
  iucn: IucnStatus;
  endemicity: Endemicity;
  /** Close-up thumbnails beside the main photo (Fruit, Bark, ...). `src` unset renders a placeholder. */
  gallery: { label: string; src?: string }[];
  sections: MorphSection[];
  /** Main photo URL. Unset renders a placeholder. */
  photo?: string;
  /** URL of a .glb model. When set, the 3D toggle on the page is enabled. */
  model?: string;
  /** Shape of the schematic 3D tree drawn in code. When set, the 3D toggle shows it. */
  tree?: TreeForm;
};

/** A clickable part of a schematic tree; each maps to one morphology section. */
export type TreePartId = "leaves" | "trunk" | "flowers" | "fruit";

/**
 * Proportions and colours for a schematic tree. Sizes are in metres for a mature tree; colours
 * are display tints, not recorded traits. Leave `flowers` or `fruit` out to draw none.
 */
export type TreeForm = {
  height: number;
  crownWidth: number;
  /** Share of the height taken by the crown, 0–1. */
  crownDepth: number;
  crownShape: "umbrella" | "round" | "conical" | "irregular";
  /** Trunk diameter at the base. */
  trunkGirth: number;
  buttress?: boolean;
  barkColour: string;
  leafColour: string;
  flowers?: { colour: string };
  fruit?: { kind: "disc-pod" | "capsule" | "drupe" | "winged-nut" | "cone"; colour: string };
};

/** A species as the admin panel edits it: the public record plus everything the species page shows. */
export type AdminSpecies = Species & {
  localName?: string;
  iucn: IucnStatus;
  endemicity: Endemicity;
  traits: SpeciesTraits;
  /** section title → "Additional note" */
  notes: Record<string, string>;
  /** section title → free-text label → value, for rows that aren't dropdown traits (Bark, Diet) */
  text: Record<string, Record<string, string>>;
  /** Uploaded file ids (see `src/lib/admin/files.ts`). */
  photos: { main?: string; parts: Record<string, string> };
  model?: string;
  /** ISO timestamp of the last save. */
  updatedAt: string;
};

/** Everything the demo admin store starts from (and returns to on "Reset demo data"). */
export type AdminSeed = {
  species: AdminSpecies[];
  schema: TraitSchema;
  posts: Post[];
  publications: Publication[];
};

/** One dropdown in the "describe it" form, e.g. Leaf → Shape. */
export type TraitField = { id: string; label: string; options: string[] };

/** A heading in the form (Leaf, Flowers, ...). `presence` adds a "Present? Yes / No" toggle that gates the fields. */
export type TraitGroup = { id: string; label: string; presence?: boolean; fields: TraitField[] };

/** The editable definition of the form; the admin panel will own this. */
export type TraitSchema = Record<Kind, TraitGroup[]>;

/** A species' recorded traits, keyed "group.field" (and "group" for presence: "yes" | "no"). */
export type SpeciesTraits = Record<string, string>;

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
