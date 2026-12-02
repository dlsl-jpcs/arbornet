import type { AdminSpecies, Post, Publication } from "@/data/types";
import { slugify, validatePost, validatePublication, validateSpecies } from "../validate";

const species = (over: Partial<AdminSpecies> = {}): AdminSpecies => ({
  slug: "narra",
  commonName: "Narra",
  scientificName: "Pterocarpus indicus",
  kind: "plants",
  taxonomy: { top: "Magnoliophyta", class: "Magnoliopsida", order: "Fabales", family: "Fabaceae", genus: "Pterocarpus" },
  photoAspect: 1,
  iucn: "Endangered",
  endemicity: "Native",
  traits: {},
  notes: {},
  text: {},
  photos: { parts: {} },
  updatedAt: "",
  ...over,
});

describe("slugify", () => {
  it("makes lowercase hyphenated slugs and strips accents and punctuation", () => {
    expect(slugify("  Rain tree (Samánea)!  ")).toBe("rain-tree-samanea");
    expect(slugify("---")).toBe("");
  });
});

describe("validateSpecies", () => {
  it("accepts a complete species", () => {
    expect(validateSpecies(species(), [])).toEqual({});
  });

  it("requires names, a slug and every rank, naming the rank", () => {
    const e = validateSpecies(species({ commonName: " ", scientificName: "", slug: "", taxonomy: { top: "", class: "C", order: "O", family: "F", genus: "" } }), []);
    expect(e.commonName).toBeDefined();
    expect(e.scientificName).toBeDefined();
    expect(e.slug).toBeDefined();
    expect(e["taxonomy.top"]).toBe("Enter the division.");
    expect(e["taxonomy.genus"]).toBe("Enter the genus.");
    expect(e["taxonomy.class"]).toBeUndefined();
  });

  it("calls the top animal rank a phylum", () => {
    const e = validateSpecies(species({ kind: "animals", taxonomy: { top: "", class: "C", order: "O", family: "F", genus: "G" } }), []);
    expect(e["taxonomy.top"]).toBe("Enter the phylum.");
  });

  it("rejects malformed, reserved and duplicate slugs", () => {
    expect(validateSpecies(species({ slug: "Not A Slug" }), []).slug).toMatch(/lowercase/);
    expect(validateSpecies(species({ slug: "describe" }), []).slug).toMatch(/reserved/);
    expect(validateSpecies(species({ slug: "narra" }), [species()]).slug).toMatch(/already uses/);
  });

  it("checks the optional model address", () => {
    expect(validateSpecies(species({ model: "/models/narra.glb" }), [])).toEqual({});
    expect(validateSpecies(species({ model: "https://cdn.example.org/narra.glb" }), [])).toEqual({});
    expect(validateSpecies(species({ model: "narra.glb" }), []).model).toBeDefined();
  });
});

const post = (over: Partial<Post> = {}): Post => ({ slug: "a", tag: "Event", date: "2026-12-03", title: "A", excerpt: "x", body: ["b"], ...over });

describe("validatePost", () => {
  it("accepts a text-only post", () => {
    expect(validatePost(post(), [])).toEqual({});
  });
  it("flags every missing field, including a body of blank paragraphs and a bad date", () => {
    const e = validatePost(post({ title: "", tag: "", excerpt: "", body: ["  "], date: "12/03/2026" }), []);
    expect(Object.keys(e).sort()).toEqual(["body", "date", "excerpt", "tag", "title"]);
  });
  it("rejects a duplicate slug", () => {
    expect(validatePost(post(), [post()]).slug).toBeDefined();
  });
});

const pub = (over: Partial<Publication> = {}): Publication => ({
  slug: "p",
  title: "P",
  type: "Thesis",
  year: 2026,
  authors: ["A"],
  abstract: ["x"],
  fact: "f",
  ...over,
});

describe("validatePublication", () => {
  it("accepts a complete publication", () => {
    expect(validatePublication(pub(), [])).toEqual({});
  });
  it("checks year range, authors, abstract and link format", () => {
    const e = validatePublication(pub({ year: 1800, authors: [" "], abstract: [], url: "ftp://x" }), []);
    expect(Object.keys(e).sort()).toEqual(["abstract", "authors", "url", "year"]);
  });
});
