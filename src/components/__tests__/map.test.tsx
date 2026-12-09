import { act, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ArboretumMap } from "@/components/map/ArboretumMap";
import type { Quadrant, QuadrantSpecies, Species } from "@/data/types";

const sp = (slug: string, commonName: string, count: number, kind: Species["kind"] = "plants"): QuadrantSpecies => ({
  count,
  slug,
  commonName,
  scientificName: `${commonName} scientificus`,
  kind,
  taxonomy: { top: "T", class: "C", order: "O", family: "F", genus: "G" },
  photoAspect: 1,
});

const quadrants: Quadrant[] = [
  { id: "nw", name: "North-west grove", blurb: "NW blurb", total: 17, species: [sp("narra", "Narra", 12), sp("bulbul", "Bulbul", 5, "animals")] },
  { id: "ne", name: "North-east grove", blurb: "NE blurb", total: 7, species: [sp("molave", "Molave", 7)] },
  { id: "sw", name: "South-west grove", blurb: "SW blurb", total: 0, species: [] },
  { id: "se", name: "South-east grove", blurb: "SE blurb", total: 3, species: [sp("duhat", "Duhat", 3)] },
];

function stubMedia(hover: boolean) {
  window.matchMedia = vi.fn().mockImplementation((query: string) => ({
    matches: query.includes("hover: hover") ? hover : false,
    media: query,
    onchange: null,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
    dispatchEvent: () => false,
  }));
}

const quadrantButton = (name: RegExp) => screen.getByRole("button", { name });

describe("ArboretumMap", () => {
  describe("with a hover-capable pointer", () => {
    beforeEach(() => stubMedia(true));

    it("shows a labelled button per quadrant with its species count", () => {
      render(<ArboretumMap quadrants={quadrants} />);
      expect(quadrantButton(/North-west grove, 2 species/)).toBeInTheDocument();
      expect(quadrantButton(/North-east grove, 1 species/)).toBeInTheDocument();
      expect(quadrantButton(/South-west grove, 0 species/)).toBeInTheDocument();
      expect(quadrantButton(/South-east grove, 1 species/)).toBeInTheDocument();
      expect(screen.queryByRole("region")).toBeNull();
    });

    it("previews a quadrant's species on hover and hides them on leave", async () => {
      const user = userEvent.setup();
      render(<ArboretumMap quadrants={quadrants} />);
      await user.hover(quadrantButton(/North-west/));
      const card = screen.getByRole("region", { name: "North-west grove" });
      expect(within(card).getByRole("link", { name: /Narra/ })).toHaveAttribute("href", "/species/narra");
      expect(within(card).getByRole("link", { name: /Bulbul/ })).toHaveAttribute("href", "/species/bulbul");
      expect(within(card).getByText("1 plant · 1 animal")).toBeInTheDocument();
      expect(within(card).getByText("Total recorded:")).toHaveTextContent("Total recorded: 17");
      expect(within(card).getByRole("link", { name: /Narra.*12\s*recorded/ })).toBeInTheDocument();
      expect(within(card).getByRole("link", { name: /Bulbul.*5\s*recorded/ })).toBeInTheDocument();
      expect(quadrantButton(/North-west/)).toHaveAttribute("aria-expanded", "true");
      await user.unhover(quadrantButton(/North-west/));
      expect(screen.queryByRole("region")).toBeNull();
    });

    it("keeps the card open while the pointer is on the card itself", async () => {
      const user = userEvent.setup();
      render(<ArboretumMap quadrants={quadrants} />);
      const button = quadrantButton(/North-west/);
      await user.hover(button);
      const link = within(screen.getByRole("region")).getByRole("link", { name: /Narra/ });
      // Moving onto the card is a move within the quadrant's cell: browsers set relatedTarget, user-event doesn't.
      fireEvent.mouseOut(button, { relatedTarget: link });
      fireEvent.mouseOver(link, { relatedTarget: button });
      expect(screen.getByRole("region", { name: "North-west grove" })).toBeInTheDocument();
      fireEvent.mouseOut(link, { relatedTarget: document.body });
      expect(screen.queryByRole("region")).toBeNull();
    });

    it("pins on click so the card survives the pointer leaving, and a second click unpins", async () => {
      const user = userEvent.setup();
      render(<ArboretumMap quadrants={quadrants} />);
      await user.click(quadrantButton(/North-east/));
      await user.unhover(quadrantButton(/North-east/));
      expect(screen.getByRole("region", { name: "North-east grove" })).toBeInTheDocument();
      expect(screen.getByRole("button", { name: "Close species list" })).toBeInTheDocument();
      await user.click(quadrantButton(/North-east/));
      await user.unhover(quadrantButton(/North-east/));
      expect(screen.queryByRole("region")).toBeNull();
    });

    it("closes a pinned card with Escape and returns focus to its quadrant", async () => {
      const user = userEvent.setup();
      render(<ArboretumMap quadrants={quadrants} />);
      await user.click(quadrantButton(/South-east/));
      expect(screen.getByRole("region", { name: "South-east grove" })).toBeInTheDocument();
      await user.keyboard("{Escape}");
      expect(screen.queryByRole("region")).toBeNull();
      expect(quadrantButton(/South-east/)).toHaveFocus();
    });

    it("closes a pinned card with its close button", async () => {
      const user = userEvent.setup();
      render(<ArboretumMap quadrants={quadrants} />);
      await user.click(quadrantButton(/North-west/));
      await user.click(screen.getByRole("button", { name: "Close species list" }));
      await user.unhover(quadrantButton(/North-west/));
      expect(screen.queryByRole("region")).toBeNull();
    });

    it("closes a pinned card when clicking outside the map", async () => {
      const user = userEvent.setup();
      render(
        <>
          <ArboretumMap quadrants={quadrants} />
          <p>elsewhere</p>
        </>,
      );
      await user.click(quadrantButton(/North-west/));
      await user.unhover(quadrantButton(/North-west/));
      fireEvent.pointerDown(screen.getByText("elsewhere"));
      expect(screen.queryByRole("region")).toBeNull();
    });

    it("opens from the keyboard: Tab to a quadrant, Enter pins it", async () => {
      const user = userEvent.setup();
      render(<ArboretumMap quadrants={quadrants} />);
      await user.tab();
      expect(quadrantButton(/North-west/)).toHaveFocus();
      expect(screen.getByRole("region", { name: "North-west grove" })).toBeInTheDocument();
      await user.keyboard("{Enter}");
      await user.unhover(quadrantButton(/North-west/));
      expect(screen.getByRole("region", { name: "North-west grove" })).toBeInTheDocument();
    });

    it("says so when a quadrant has no species", async () => {
      const user = userEvent.setup();
      render(<ArboretumMap quadrants={quadrants} />);
      await user.hover(quadrantButton(/South-west/));
      const card = screen.getByRole("region");
      expect(within(card).getByText("No species recorded here yet.")).toBeInTheDocument();
      expect(within(card).getByText("Total recorded:")).toHaveTextContent("Total recorded: 0");
    });
  });

  describe("on a touch screen", () => {
    beforeEach(() => stubMedia(false));

    it("opens a bottom sheet on tap and closes it with the close button", async () => {
      const user = userEvent.setup();
      render(<ArboretumMap quadrants={quadrants} />);
      expect(screen.queryByRole("dialog")).toBeNull();
      await user.click(quadrantButton(/North-west/));
      const dialog = screen.getByRole("dialog", { name: "North-west grove" });
      expect(within(dialog).getByRole("link", { name: /Narra/ })).toHaveAttribute("href", "/species/narra");
      expect(within(dialog).getByText("Total recorded:")).toHaveTextContent("Total recorded: 17");
      expect(screen.queryByRole("region")).toBeNull();
      await user.click(within(dialog).getByRole("button", { name: "Close species list" }));
      expect(screen.queryByRole("dialog")).toBeNull();
      expect(quadrantButton(/North-west/)).toHaveFocus();
    });

    it("closes the sheet with Escape", async () => {
      const user = userEvent.setup();
      render(<ArboretumMap quadrants={quadrants} />);
      await user.click(quadrantButton(/South-east/));
      expect(screen.getByRole("dialog")).toBeInTheDocument();
      await act(async () => {
        await user.keyboard("{Escape}");
      });
      expect(screen.queryByRole("dialog")).toBeNull();
    });
  });
});
