import { matchTier, normalizeText, rankMatches } from "@/data/search";

describe("normalizeText", () => {
  it("lowercases, strips accents and collapses whitespace", () => {
    expect(normalizeText("  Bañaba   TREE ")).toBe("banaba tree");
  });
});

describe("matchTier", () => {
  it("orders exact < prefix < word-prefix < substring < typo", () => {
    expect(matchTier("narra", "Narra")).toBe(0);
    expect(matchTier("nar", "Narra")).toBe(1);
    expect(matchTier("nar", "Rose narra")).toBe(2);
    expect(matchTier("arr", "Narra")).toBe(3);
    expect(matchTier("narrra", "Narra")).toBe(4);
  });

  it("returns null when nothing matches", () => {
    expect(matchTier("zzz", "Narra")).toBeNull();
  });

  it("does not typo-match short queries", () => {
    expect(matchTier("nar", "Naga")).toBeNull();
  });

  it("allows two typos only for queries of 7+ characters", () => {
    expect(matchTier("pterocarpuss", "Pterocarpus")).toBe(4);
    expect(matchTier("pterocrapus", "Pterocarpus")).toBe(4);
    expect(matchTier("narrrra", "Narra")).toBe(4);
    expect(matchTier("nbbba", "Narra")).toBeNull();
  });

  it("matches ignoring accents and case", () => {
    expect(matchTier("BANABA", "Bañaba")).toBe(0);
  });

  it("treats regex characters as plain text", () => {
    expect(() => matchTier("a(b", "Narra")).not.toThrow();
    expect(matchTier("a(b", "Narra")).toBeNull();
  });
});

describe("rankMatches", () => {
  const items = [
    { id: "long", names: ["Philippine narra tree", "Pterocarpus indicus"] },
    { id: "exact", names: ["Narra"] },
    { id: "prefix", names: ["Narrow-leaved fern"] },
    { id: "other", names: ["Banaba"] },
    { id: "short", names: ["Narr"] },
  ];
  const run = (q: string) => rankMatches(q, items, (i) => i.names).map((i) => i.id);

  it("puts the best match first and drops non-matches", () => {
    expect(run("narra")).toEqual(["exact", "long", "short"]);
    expect(run("narr")).toEqual(["short", "exact", "prefix", "long"]);
  });

  it("scores each item by its best-matching name", () => {
    expect(run("pterocarpus")).toEqual(["long"]);
  });

  it("returns nothing for empty or whitespace queries", () => {
    expect(run("")).toEqual([]);
    expect(run("   ")).toEqual([]);
  });

  it("breaks ties by shorter name, then alphabetically", () => {
    const tie = [
      { id: "alpha", names: ["Alpha tree"] },
      { id: "oak", names: ["Oak tree"] },
      { id: "exact", names: ["Tree"] },
      { id: "elm", names: ["Elm tree"] },
    ];
    // "Tree" is exact; the rest are word-prefix matches: shorter first, then A–Z.
    expect(rankMatches("tree", tie, (i) => i.names).map((i) => i.id)).toEqual(["exact", "elm", "oak", "alpha"]);
  });
});
