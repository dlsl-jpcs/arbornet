import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { SpeciesBrowser } from "@/components/species/SpeciesBrowser";
import type { BrowseState } from "@/data/species-query";
import type { Kind, Species } from "@/data/types";

// The real hook only works inside Next's router; here the router's view of the URL is a variable we control.
const nav = vi.hoisted(() => ({ search: null as string | null }));
vi.mock("next/navigation", () => ({
  useSearchParams: () => (nav.search === null ? null : new URLSearchParams(nav.search)),
}));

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
const species: Species[] = [
  mk("narra", "Narra", "Pterocarpus indicus", "plants", MAG, DICOT, "Fabales", "Fabaceae", "Pterocarpus"),
  mk("banaba", "Banaba", "Lagerstroemia speciosa", "plants", MAG, DICOT, "Myrtales", "Lythraceae", "Lagerstroemia"),
  mk("fern", "Sword brake fern", "Pteris ensiformis", "plants", "Pteridophyta", "Polypodiopsida", "Polypodiales", "Pteridaceae", "Pteris"),
];
const ROOT: BrowseState = { kind: "plants", path: [], q: "", view: "grid" };
const tree = (
  initial: BrowseState = ROOT,
) => <SpeciesBrowser species={species} commonNames={{}} initial={initial} />;
const h2 = (name: string | RegExp) => screen.getByRole("heading", { level: 2, name });

beforeEach(() => {
  window.history.replaceState(null, "", "/species");
  nav.search = "";
});
afterEach(() => {
  nav.search = null;
});

describe("SpeciesBrowser — following the router's URL", () => {
  it("starts from the URL when it differs from the server's initial state (e.g. Back from a species page)", () => {
    nav.search = "division=Magnoliophyta&class=Magnoliopsida&order=Fabales&family=Fabaceae&genus=Pterocarpus";
    render(tree());
    expect(h2("Species in Pterocarpus")).toBeInTheDocument();
  });

  it("resets when an in-app link changes the URL under it", () => {
    nav.search = "division=Magnoliophyta";
    const { rerender } = render(tree({ ...ROOT, path: [MAG] }));
    expect(h2("Classes in Magnoliophyta")).toBeInTheDocument();
    nav.search = "";
    rerender(tree({ ...ROOT, path: [MAG] }));
    expect(h2("Divisions of Plantae")).toBeInTheDocument();
  });

  it("does not undo a keystroke when the router reports the previous URL late", async () => {
    const user = userEvent.setup();
    const { rerender } = render(tree());
    const box = screen.getByRole("searchbox");
    await user.type(box, "nar");
    await waitFor(() => expect(window.location.search).toBe("?q=nar"));
    await user.type(box, "r"); // typed before the router's update for "?q=nar" has landed
    nav.search = "q=nar";
    await act(async () => rerender(tree()));
    expect(screen.getByRole("searchbox")).toHaveValue("narr");
  });
});
