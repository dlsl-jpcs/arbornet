import { act, fireEvent, render, screen } from "@testing-library/react";
import { SpeciesShowcase } from "@/components/home/SpeciesShowcase";
import type { Kind, Species } from "@/data/types";

const sp = (slug: string, commonName: string, kind: Kind): Species => ({ slug, commonName, scientificName: `${commonName} sci`, kind, taxonomy: { top: "T", class: "C", order: "O", family: "F", genus: "G" }, photoAspect: 1 });
const featured: Record<Kind, Species[]> = {
  plants: [sp("narra", "Narra", "plants"), sp("banaba", "Banaba", "plants"), sp("molave", "Molave", "plants")],
  animals: [sp("bulbul", "Philippine bulbul", "animals"), sp("fantail", "Pied fantail", "animals"), sp("rose", "Common rose", "animals")],
};

function mockReducedMotion(reduce: boolean) {
  window.matchMedia = vi.fn().mockImplementation((q: string) => ({
    matches: reduce && q.includes("reduce"),
    media: q,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
    onchange: null,
    dispatchEvent: () => false,
  }));
}

const current = () => screen.getByRole("link", { name: /sci/ });

describe("SpeciesShowcase", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    mockReducedMotion(false);
  });
  afterEach(() => vi.useRealTimers());

  it("starts on the first plant and advances every 6 seconds", () => {
    render(<SpeciesShowcase featured={featured} />);
    expect(current()).toHaveTextContent("Narra");
    act(() => vi.advanceTimersByTime(6000));
    expect(current()).toHaveTextContent("Banaba");
  });

  it("never auto-advances with reduced motion on", () => {
    mockReducedMotion(true);
    render(<SpeciesShowcase featured={featured} />);
    act(() => vi.advanceTimersByTime(18000));
    expect(current()).toHaveTextContent("Narra");
  });

  it("pauses while hovered", () => {
    render(<SpeciesShowcase featured={featured} />);
    fireEvent.mouseEnter(screen.getByRole("region", { name: "Featured species" }));
    act(() => vi.advanceTimersByTime(12000));
    expect(current()).toHaveTextContent("Narra");
  });

  it("switches to animals from the toggle", () => {
    render(<SpeciesShowcase featured={featured} />);
    fireEvent.click(screen.getByRole("radio", { name: "Animals" }));
    expect(current()).toHaveTextContent("Philippine bulbul");
    expect(screen.getByRole("radio", { name: "Animals" })).toBeChecked();
  });

  it("links the caption to the species page", () => {
    render(<SpeciesShowcase featured={featured} />);
    expect(current()).toHaveAttribute("href", "/species/narra");
  });

  it("marks the current dot and jumps on dot press", () => {
    render(<SpeciesShowcase featured={featured} />);
    const dots = screen.getAllByRole("button", { name: /^Show / });
    expect(dots).toHaveLength(3);
    expect(dots[0]).toHaveAttribute("aria-current", "true");
    fireEvent.click(dots[2]);
    expect(current()).toHaveTextContent("Molave");
  });
});
