import { fireEvent, render, screen } from "@testing-library/react";
import { ResultRow } from "@/components/species/ResultRow";
import { SpeciesCard, SPECIES_BODY_H } from "@/components/species/SpeciesCard";
import { TaxonCard, TAXON_BODY_H } from "@/components/species/TaxonCard";
import type { Species, Taxon } from "@/data/types";

const order: Taxon = {
  rank: "order",
  name: "Fabales",
  commonName: "Legumes and allies",
  path: ["Magnoliophyta", "Magnoliopsida", "Fabales"],
  speciesCount: 10,
  childCount: 1,
  aspect: 0.8,
};
const genus: Taxon = { ...order, rank: "genus", name: "Pterocarpus", commonName: "Narra and relatives", speciesCount: 1, childCount: 1 };
const narra: Species = {
  slug: "narra",
  commonName: "Narra",
  scientificName: "Pterocarpus indicus",
  kind: "plants",
  taxonomy: { top: "Magnoliophyta", class: "Magnoliopsida", order: "Fabales", family: "Fabaceae", genus: "Pterocarpus" },
  photoAspect: 0.75,
};

/** Fires a click and reports whether React's handlers prevented the default (then cancels it, so jsdom doesn't try to navigate). */
function clickWasPrevented(el: Element, init?: MouseEventInit): boolean {
  let prevented = false;
  const observe = (e: Event) => {
    prevented = e.defaultPrevented;
    e.preventDefault();
  };
  document.addEventListener("click", observe);
  fireEvent.click(el, init);
  document.removeEventListener("click", observe);
  return prevented;
}

describe("TaxonCard", () => {
  it("shows rank, name, common name and counts, and links to the href", () => {
    render(<TaxonCard taxon={order} kind="plants" href="/species?division=Magnoliophyta" onSelect={() => {}} />);
    const link = screen.getByRole("link");
    expect(link).toHaveAttribute("href", "/species?division=Magnoliophyta");
    expect(link).toHaveTextContent("Order");
    expect(link).toHaveTextContent("Fabales");
    expect(link).toHaveTextContent("Legumes and allies");
    expect(link).toHaveTextContent("10 species · 1 family");
  });

  it("selects in place on a plain click but lets modified clicks open normally", () => {
    const onSelect = vi.fn();
    render(<TaxonCard taxon={order} kind="plants" href="/species" onSelect={onSelect} />);
    const link = screen.getByRole("link");
    expect(clickWasPrevented(link)).toBe(true); // no page navigation: it drills in place
    expect(onSelect).toHaveBeenCalledWith(order);
    onSelect.mockClear();
    expect(clickWasPrevented(link, { ctrlKey: true })).toBe(false);
    expect(clickWasPrevented(link, { metaKey: true })).toBe(false);
    expect(onSelect).not.toHaveBeenCalled();
  });

  it("italicises genus names but not higher ranks", () => {
    const { rerender } = render(<TaxonCard taxon={genus} kind="plants" href="/species" onSelect={() => {}} />);
    expect(screen.getByText("Pterocarpus").tagName).toBe("I");
    expect(screen.getByRole("link")).toHaveTextContent("1 species");
    rerender(<TaxonCard taxon={order} kind="plants" href="/species" onSelect={() => {}} />);
    expect(screen.getByText("Fabales").closest("i")).toBeNull();
  });

  it("labels the top rank by kind and hides the decorative photo from assistive tech", () => {
    render(<TaxonCard taxon={{ ...order, rank: "top", name: "Chordata", commonName: undefined }} kind="animals" href="/species" onSelect={() => {}} />);
    expect(screen.getByRole("link")).toHaveTextContent("Phylum");
    expect(screen.queryByRole("img")).toBeNull();
  });

  it("copes with very long names", () => {
    const name = "Averyveryverylongtaxonname".repeat(5);
    render(<TaxonCard taxon={{ ...order, name }} kind="plants" href="/species" onSelect={() => {}} />);
    expect(screen.getByRole("link")).toHaveTextContent(name);
  });

  it("exports a fixed body height for layout", () => {
    expect(TAXON_BODY_H).toBe(148);
  });
});

describe("SpeciesCard", () => {
  it("shows common name, italic scientific name and family, linking to the species", () => {
    render(<SpeciesCard species={narra} href="/species/narra" />);
    expect(screen.getByRole("link")).toHaveAttribute("href", "/species/narra");
    expect(screen.getByText("Narra")).toBeInTheDocument();
    expect(screen.getByText("Pterocarpus indicus").tagName).toBe("I");
    expect(screen.getByText("Fabaceae")).toBeInTheDocument();
    expect(screen.queryByRole("img")).toBeNull();
    expect(SPECIES_BODY_H).toBe(116);
  });

  it("handles hybrid names", () => {
    render(<SpeciesCard species={{ ...narra, scientificName: "Mentha × piperita" }} href="/species/x" />);
    expect(screen.getByText("Mentha × piperita")).toBeInTheDocument();
  });
});

describe("ResultRow", () => {
  it("renders a taxon row with its counts and selects in place", () => {
    const onSelect = vi.fn();
    render(<ResultRow item={{ type: "taxon", taxon: genus }} kind="plants" href="/species?genus=Pterocarpus" onSelect={onSelect} />);
    const link = screen.getByRole("link");
    expect(link).toHaveTextContent("Genus");
    expect(link).toHaveTextContent("Pterocarpus");
    expect(link).toHaveTextContent("Narra and relatives");
    expect(link).toHaveTextContent("1 species");
    expect(screen.getByText("Pterocarpus").tagName).toBe("I");
    fireEvent.click(link);
    expect(onSelect).toHaveBeenCalledWith(genus);
  });

  it("renders a species row with common name, scientific name and family", () => {
    render(<ResultRow item={{ type: "species", species: narra }} kind="plants" href="/species/narra" onSelect={() => {}} />);
    const link = screen.getByRole("link");
    expect(link).toHaveAttribute("href", "/species/narra");
    expect(link).toHaveTextContent("Narra");
    expect(link).toHaveTextContent("Pterocarpus indicus");
    expect(link).toHaveTextContent("Fabaceae");
  });
});
