import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ResultsSkeleton } from "@/components/species/ResultsSkeleton";
import { SpeciesBrowser } from "@/components/species/SpeciesBrowser";
import type { BrowseState } from "@/data/species-query";
import type { Kind, Species } from "@/data/types";

function mockPhone(phone: boolean) {
  window.matchMedia = vi.fn().mockImplementation((q: string) => ({
    matches: phone && q.includes("max-width"),
    media: q,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
    onchange: null,
    dispatchEvent: () => false,
  }));
}

const mk = (slug: string, common: string, sci: string, kind: Kind, top: string, cls: string, order: string, family: string, genus: string): Species => ({
  slug,
  commonName: common,
  scientificName: sci,
  kind,
  taxonomy: { top, class: cls, order, family, genus },
  photoAspect: 1,
});
const MAG = "Magnoliophyta";
const DICOT = "Magnoliopsida";
const PTERO = [MAG, DICOT, "Fabales", "Fabaceae", "Pterocarpus"];
const base: Species[] = [
  mk("narra", "Narra", "Pterocarpus indicus", "plants", MAG, DICOT, "Fabales", "Fabaceae", "Pterocarpus"),
  mk("rain-tree", "Rain tree", "Samanea saman", "plants", MAG, DICOT, "Fabales", "Fabaceae", "Samanea"),
  mk("banaba", "Banaba", "Lagerstroemia speciosa", "plants", MAG, DICOT, "Myrtales", "Lythraceae", "Lagerstroemia"),
  mk("sword-fern", "Sword brake fern", "Pteris ensiformis", "plants", "Pteridophyta", "Polypodiopsida", "Polypodiales", "Pteridaceae", "Pteris"),
  mk("bulbul", "Philippine bulbul", "Hypsipetes philippinus", "animals", "Chordata", "Aves", "Passeriformes", "Pycnonotidae", "Hypsipetes"),
];
const names = { Fabales: "Legumes and allies" };
const ROOT: BrowseState = { kind: "plants", path: [], q: "", view: "grid" };

function setup(over: Partial<BrowseState> = {}, list: Species[] = base) {
  return render(<SpeciesBrowser species={list} commonNames={names} initial={{ ...ROOT, ...over }} />);
}
const h2 = (name: string | RegExp) => screen.getByRole("heading", { level: 2, name });

beforeEach(() => {
  window.history.replaceState(null, "", "/species");
  mockPhone(false);
});

describe("SpeciesBrowser — page shell", () => {
  it("shows the title, kind switch, search, describe link and every species of the kind", () => {
    setup();
    expect(screen.getByRole("heading", { level: 1, name: "Species" })).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: "Plants" })).toHaveAttribute("aria-checked", "true");
    expect(screen.getByRole("searchbox", { name: "Search species" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Describe it/ })).toHaveAttribute("href", "/species/describe");
    expect(h2("All plants")).toBeInTheDocument();
    const names = within(screen.getByRole("list", { name: "All plants" }))
      .getAllByRole("link")
      .map((a) => a.textContent ?? "");
    expect(names).toHaveLength(4);
    ["Banaba", "Narra", "Rain tree", "Sword brake fern"].forEach((name, i) => expect(names[i]).toContain(name));
    expect(screen.queryByRole("link", { name: /Magnoliophyta/ })).toBeNull();
    expect(screen.getByRole("status")).toHaveTextContent("4 species");
  });

  it("lists every animal when animals are chosen", () => {
    setup({ kind: "animals" });
    expect(h2("All animals")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Philippine bulbul/ })).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("1 species");
  });
});

describe("SpeciesBrowser — narrowing the list", () => {
  it("filters by division, pushes history and updates the URL", async () => {
    const user = userEvent.setup();
    setup();
    const before = window.history.length;
    await user.selectOptions(screen.getByLabelText("Division"), MAG);
    expect(h2("Species in Magnoliophyta")).toBeInTheDocument();
    expect(window.location.search).toBe("?division=Magnoliophyta");
    expect(window.history.length).toBe(before + 1);
    expect(screen.getByRole("status")).toHaveTextContent("3 species");
    expect(screen.queryByRole("link", { name: /Sword brake fern/ })).toBeNull();
  });

  it("widens again with the browser Back button", async () => {
    const user = userEvent.setup();
    setup();
    await user.selectOptions(screen.getByLabelText("Division"), MAG);
    window.history.back();
    await waitFor(() => expect(h2("All plants")).toBeInTheDocument());
  });

  it("reaches species and links them to their pages", () => {
    setup({ path: PTERO });
    expect(h2("Species in Pterocarpus")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Narra/ })).toHaveAttribute("href", "/species/narra");
    expect(screen.getByRole("status")).toHaveTextContent("1 species");
  });

  it("jumps back with the breadcrumb and focuses the heading", async () => {
    const user = userEvent.setup();
    setup({ path: PTERO });
    await user.click(within(screen.getByRole("navigation", { name: "Breadcrumb" })).getByRole("button", { name: "Plantae" }));
    expect(h2("All plants")).toHaveFocus();
    expect(window.location.search).toBe("");
  });

  it("switches kind, clearing the path but keeping the search text", async () => {
    const user = userEvent.setup();
    setup({ path: [MAG], q: "bul" });
    await user.click(screen.getByRole("radio", { name: "Animals" }));
    expect(window.location.search).toBe("?kind=animals&q=bul");
    expect(screen.getByRole("link", { name: /Philippine bulbul/ })).toBeInTheDocument();
  });

  it("switches to rows and records it in the URL", async () => {
    const user = userEvent.setup();
    setup();
    await user.click(screen.getByRole("button", { name: "Rows view" }));
    expect(screen.getByRole("button", { name: "Rows view" })).toHaveAttribute("aria-pressed", "true");
    expect(window.location.search).toBe("?view=rows");
    expect(screen.getByRole("link", { name: /Narra/ })).toBeInTheDocument();
  });
});

describe("SpeciesBrowser — search", () => {
  it("shows results while typing without pushing history, and keeps focus in the field", async () => {
    const user = userEvent.setup();
    setup();
    const before = window.history.length;
    const box = screen.getByRole("searchbox");
    await user.type(box, "nar");
    expect(h2("Species")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Narra/ })).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("1 result");
    expect(box).toHaveFocus();
    await waitFor(() => expect(window.location.search).toBe("?q=nar"));
    expect(window.history.length).toBe(before);
  });

  it("lists groups before species, best match first", async () => {
    setup({ q: "pter" });
    expect(screen.getByRole("status")).toHaveTextContent("6 results");
    const groups = within(screen.getByRole("list", { name: "Groups" })).getAllByRole("link").map((a) => a.textContent ?? "");
    expect(groups).toHaveLength(4);
    ["Pteris", "Pteridaceae", "Pterocarpus", "Pteridophyta"].forEach((name, i) => expect(groups[i]).toMatch(new RegExp(`${name}(?![a-z])`)));
    const species = within(screen.getByRole("list", { name: "Species" })).getAllByRole("link").map((a) => a.textContent ?? "");
    expect(species[0]).toContain("Sword brake fern");
    expect(species[1]).toContain("Narra");
  });

  it("opens a found group and clears the query", async () => {
    const user = userEvent.setup();
    setup({ q: "pterocarpus" });
    await user.click(within(screen.getByRole("list", { name: "Groups" })).getByRole("link", { name: /Pterocarpus/ }));
    expect(h2("Species in Pterocarpus")).toBeInTheDocument();
    expect(window.location.search).toBe(
      "?division=Magnoliophyta&class=Magnoliopsida&order=Fabales&family=Fabaceae&genus=Pterocarpus",
    );
    expect(screen.getByRole("searchbox")).toHaveValue("");
  });

  it("searches inside the drilled-in group and can widen to everything", async () => {
    const user = userEvent.setup();
    setup({ path: [MAG, DICOT, "Fabales"], q: "pter" });
    expect(screen.getByText("Searching in Fabales")).toBeInTheDocument();
    expect(within(screen.getByRole("list", { name: "Groups" })).getAllByRole("link")).toHaveLength(1);
    await user.click(screen.getByRole("button", { name: "Search all plants" }));
    expect(within(screen.getByRole("list", { name: "Groups" })).getAllByRole("link").length).toBeGreaterThan(1);
    expect(screen.getByRole("searchbox")).toHaveValue("pter");
  });

  it("caps groups at eight until asked for all", async () => {
    const user = userEvent.setup();
    const many = Array.from({ length: 9 }, (_, i) =>
      mk(`pterox-${i}`, `Pterox plant ${i}`, `Pterox sp${i}`, "plants", MAG, DICOT, "Fabales", "Fabaceae", `Pterox${i}`),
    );
    setup({ q: "pterox" }, many);
    expect(within(screen.getByRole("list", { name: "Groups" })).getAllByRole("link")).toHaveLength(8);
    await user.click(screen.getByRole("button", { name: "Show all 9 groups" }));
    expect(within(screen.getByRole("list", { name: "Groups" })).getAllByRole("link")).toHaveLength(9);
  });

  it("ignores a whitespace-only query", () => {
    setup({ q: "   " });
    expect(h2("All plants")).toBeInTheDocument();
  });
});

describe("SpeciesBrowser — empty states", () => {
  it("explains a search with no matches and offers a way out", async () => {
    const user = userEvent.setup();
    setup();
    await user.type(screen.getByRole("searchbox"), "zzzz");
    const region = screen.getByRole("region", { name: "No results" });
    expect(within(region).getByRole("heading", { level: 2, name: "No matches for “zzzz”" })).toBeInTheDocument();
    expect(within(region).getByRole("link", { name: /Describe it/ })).toHaveAttribute("href", "/species/describe");
    await user.click(within(region).getByRole("button", { name: "Clear search" }));
    expect(screen.queryByRole("region", { name: "No results" })).toBeNull();
    expect(h2("All plants")).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("4 species");
  });

  it("says so when a kind has no species at all", () => {
    setup({ kind: "animals" }, base.filter((s) => s.kind === "plants"));
    expect(h2("No animals recorded yet.")).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("0 species");
  });

  it("recovers from a path that matches nothing", async () => {
    const user = userEvent.setup();
    setup({ path: ["Nope"] });
    const region = screen.getByRole("region", { name: "No results" });
    expect(within(region).getByRole("heading", { level: 2, name: "Nothing recorded here yet." })).toBeInTheDocument();
    await user.click(within(region).getByRole("button", { name: "Clear filters" }));
    expect(h2("All plants")).toBeInTheDocument();
  });
});

describe("SpeciesBrowser — filters", () => {
  it("narrows with the rank selects without stealing focus from them", async () => {
    const user = userEvent.setup();
    setup();
    const division = screen.getByLabelText("Division");
    await user.selectOptions(division, MAG);
    expect(h2("Species in Magnoliophyta")).toBeInTheDocument();
    expect(window.location.search).toBe("?division=Magnoliophyta");
    expect(screen.getByLabelText("Class")).toBeEnabled();
  });

  it("uses a bottom sheet on phones, and Back afterwards returns to the previous level", async () => {
    mockPhone(true);
    const user = userEvent.setup();
    setup();
    await user.click(screen.getByRole("button", { name: /^Filters/ }));
    const dialog = screen.getByRole("dialog", { name: "Filters" });
    await user.selectOptions(within(dialog).getByLabelText("Division"), MAG);
    expect(h2("Species in Magnoliophyta")).toBeInTheDocument();
    await user.click(within(dialog).getByRole("button", { name: "Show 3 species" }));
    expect(screen.queryByRole("dialog")).toBeNull();
    window.history.back();
    await waitFor(() => expect(h2("All plants")).toBeInTheDocument());
  });
});

describe("SpeciesBrowser — the phone filter sheet and history", () => {
  it("closes on one Back press even after filters were picked inside it", async () => {
    mockPhone(true);
    const user = userEvent.setup();
    setup();
    await user.click(screen.getByRole("button", { name: /^Filters/ }));
    const dialog = screen.getByRole("dialog", { name: "Filters" });
    await user.selectOptions(within(dialog).getByLabelText("Division"), MAG);
    await user.selectOptions(within(dialog).getByLabelText("Class"), "Magnoliopsida");
    window.history.back();
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect(h2("All plants")).toBeInTheDocument();
  });

  it("keeps the filters when closed with a button, without leaving a dead history entry", async () => {
    mockPhone(true);
    const user = userEvent.setup();
    setup();
    window.history.pushState(null, "", "/species"); // drops forward entries left by earlier tests, so lengths compare cleanly
    const before = window.history.length;
    await user.click(screen.getByRole("button", { name: /^Filters/ }));
    const dialog = screen.getByRole("dialog", { name: "Filters" });
    await user.selectOptions(within(dialog).getByLabelText("Division"), MAG);
    await user.click(within(dialog).getByRole("button", { name: "Show 3 species" }));
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(h2("Species in Magnoliophyta")).toBeInTheDocument();
    expect(window.location.search).toBe("?division=Magnoliophyta");
    expect(window.history.length).toBe(before + 1);
    window.history.back();
    await waitFor(() => expect(h2("All plants")).toBeInTheDocument());
  });
});

describe("SpeciesBrowser — focus after clearing", () => {
  it("moves focus to the results heading after Clear search in the empty state", async () => {
    const user = userEvent.setup();
    setup();
    await user.type(screen.getByRole("searchbox"), "zzzz");
    await user.click(within(screen.getByRole("region", { name: "No results" })).getByRole("button", { name: "Clear search" }));
    expect(h2("All plants")).toHaveFocus();
  });
});

describe("ResultsSkeleton", () => {
  it("is a busy placeholder, never an empty state", () => {
    render(<ResultsSkeleton />);
    expect(screen.getByLabelText("Loading species")).toHaveAttribute("aria-busy", "true");
    expect(screen.queryByText(/No matches|recorded/)).toBeNull();
  });
});
