import { useState } from "react";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Breadcrumb } from "@/components/species/Breadcrumb";
import { DescribeTeaser } from "@/components/species/DescribeTeaser";
import { FilterSheet } from "@/components/species/FilterSheet";
import { RankFilters } from "@/components/species/RankFilters";
import { SearchField } from "@/components/species/SearchField";
import { ViewToggle } from "@/components/species/ViewToggle";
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
afterEach(() => mockPhone(false));

const sp = (slug: string, kind: Kind, top: string, cls: string, order: string, family: string, genus: string): Species => ({
  slug,
  commonName: slug,
  scientificName: `${genus} sp`,
  kind,
  taxonomy: { top, class: cls, order, family, genus },
  photoAspect: 1,
});
const MAG = "Magnoliophyta";
const DICOT = "Magnoliopsida";
const species: Species[] = [
  sp("narra", "plants", MAG, DICOT, "Fabales", "Fabaceae", "Pterocarpus"),
  sp("banaba", "plants", MAG, DICOT, "Myrtales", "Lythraceae", "Lagerstroemia"),
  sp("fern", "plants", "Pteridophyta", "Polypodiopsida", "Polypodiales", "Pteridaceae", "Pteris"),
];

describe("SearchField", () => {
  it("reports typing and shows a clear button only when there is text", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const { rerender } = render(<SearchField value="" onChange={onChange} onClear={() => {}} />);
    expect(screen.queryByRole("button", { name: "Clear search" })).toBeNull();
    await user.type(screen.getByRole("searchbox", { name: "Search species" }), "n");
    expect(onChange).toHaveBeenCalledWith("n");
    rerender(<SearchField value="nar" onChange={onChange} onClear={() => {}} />);
    expect(screen.getByRole("button", { name: "Clear search" })).toBeInTheDocument();
  });

  it("clears with the button or the Escape key", async () => {
    const user = userEvent.setup();
    const onClear = vi.fn();
    render(<SearchField value="nar" onChange={() => {}} onClear={onClear} />);
    await user.click(screen.getByRole("button", { name: "Clear search" }));
    expect(onClear).toHaveBeenCalledTimes(1);
    await user.type(screen.getByRole("searchbox"), "{Escape}");
    expect(onClear).toHaveBeenCalledTimes(2);
  });

  it("returns focus to the field after clearing, so the button disappearing doesn't drop it", async () => {
    const user = userEvent.setup();
    render(<SearchField value="nar" onChange={() => {}} onClear={() => {}} />);
    await user.click(screen.getByRole("button", { name: "Clear search" }));
    expect(screen.getByRole("searchbox")).toHaveFocus();
  });

  it("has the spec placeholder", () => {
    render(<SearchField value="" onChange={() => {}} onClear={() => {}} />);
    expect(screen.getByPlaceholderText("Search by common or scientific name")).toBeInTheDocument();
  });
});

describe("DescribeTeaser", () => {
  it("links to the describe page", () => {
    render(<DescribeTeaser />);
    expect(screen.getByText("Know what it looks like but not its name?")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Describe it/ })).toHaveAttribute("href", "/species/describe");
  });
});

describe("Breadcrumb", () => {
  it("makes every crumb but the last a button, and marks the last as current", async () => {
    const user = userEvent.setup();
    const onNavigate = vi.fn();
    render(<Breadcrumb rootLabel="Plantae" trail={[MAG, DICOT]} onNavigate={onNavigate} />);
    const nav = screen.getByRole("navigation", { name: "Breadcrumb" });
    await user.click(within(nav).getByRole("button", { name: "Plantae" }));
    expect(onNavigate).toHaveBeenLastCalledWith(0);
    await user.click(within(nav).getByRole("button", { name: MAG }));
    expect(onNavigate).toHaveBeenLastCalledWith(1);
    const current = within(nav).getByText(DICOT);
    expect(current).toHaveAttribute("aria-current", "page");
    expect(within(nav).queryByRole("button", { name: DICOT })).toBeNull();
  });

  it("shows only the root, as current, when nothing is chosen", () => {
    render(<Breadcrumb rootLabel="Plantae" trail={[]} onNavigate={() => {}} />);
    expect(screen.getByText("Plantae")).toHaveAttribute("aria-current", "page");
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("describes the search scope and offers to search everything", async () => {
    const onSearchAll = vi.fn();
    render(<Breadcrumb rootLabel="Plantae" trail={["Fabales"]} onNavigate={() => {}} searching="Searching in Fabales" onSearchAll={onSearchAll} searchAllLabel="Search all plants" />);
    expect(screen.getByText("Searching in Fabales")).toBeInTheDocument();
    await userEvent.setup().click(screen.getByRole("button", { name: "Search all plants" }));
    expect(onSearchAll).toHaveBeenCalled();
  });
});

describe("ViewToggle", () => {
  it("shows the chosen view as pressed and reports changes", async () => {
    const onChange = vi.fn();
    render(<ViewToggle value="grid" onChange={onChange} />);
    expect(screen.getByRole("button", { name: "Grid view" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("button", { name: "Rows view" })).toHaveAttribute("aria-pressed", "false");
    await userEvent.setup().click(screen.getByRole("button", { name: "Rows view" }));
    expect(onChange).toHaveBeenCalledWith("rows");
  });
});

describe("RankFilters", () => {
  it("renders one labelled select per rank, named by kind", () => {
    const { unmount } = render(<RankFilters kind="plants" species={species} path={[]} onChange={() => {}} />);
    for (const label of ["Division", "Class", "Order", "Family", "Genus"]) expect(screen.getByLabelText(label)).toBeInTheDocument();
    unmount();
    render(<RankFilters kind="animals" species={[]} path={[]} onChange={() => {}} />);
    expect(screen.getByLabelText("Phylum")).toBeInTheDocument();
  });

  it("only enables the next level to choose", () => {
    render(<RankFilters kind="plants" species={species} path={[MAG]} onChange={() => {}} />);
    expect(screen.getByLabelText("Division")).toBeEnabled();
    expect(screen.getByLabelText("Class")).toBeEnabled();
    expect(screen.getByLabelText("Order")).toBeDisabled();
    expect(screen.getByLabelText("Genus")).toBeDisabled();
  });

  it("lists only the children of the chosen parents", () => {
    render(<RankFilters kind="plants" species={species} path={[MAG, DICOT]} onChange={() => {}} />);
    const options = (label: string) => within(screen.getByLabelText(label)).getAllByRole("option").map((o) => o.textContent);
    expect(options("Division")).toEqual(["All", MAG, "Pteridophyta"]);
    expect(options("Class")).toEqual(["All", DICOT]);
    expect(options("Order")).toEqual(["All", "Fabales", "Myrtales"]);
    expect(screen.getByLabelText("Class")).toHaveValue(DICOT);
    expect(screen.getByLabelText("Order")).toHaveValue("");
  });

  it("changes the path: choosing replaces deeper levels, All truncates", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<RankFilters kind="plants" species={species} path={[MAG, DICOT, "Fabales"]} onChange={onChange} />);
    await user.selectOptions(screen.getByLabelText("Order"), "Myrtales");
    expect(onChange).toHaveBeenLastCalledWith([MAG, DICOT, "Myrtales"]);
    await user.selectOptions(screen.getByLabelText("Class"), "All");
    expect(onChange).toHaveBeenLastCalledWith([MAG]);
  });

  it("offers Clear filters only when something is chosen", async () => {
    const onChange = vi.fn();
    const { rerender } = render(<RankFilters kind="plants" species={species} path={[]} onChange={onChange} />);
    expect(screen.queryByRole("button", { name: "Clear filters" })).toBeNull();
    rerender(<RankFilters kind="plants" species={species} path={[MAG]} onChange={onChange} />);
    await userEvent.setup().click(screen.getByRole("button", { name: "Clear filters" }));
    expect(onChange).toHaveBeenCalledWith([]);
  });

  it("moves focus to the first select when filters are cleared, so it never falls to the page behind a sheet", async () => {
    render(<RankFilters kind="plants" species={species} path={[MAG]} onChange={() => {}} />);
    await userEvent.setup().click(screen.getByRole("button", { name: "Clear filters" }));
    expect(screen.getByLabelText("Division")).toHaveFocus();
  });
});

function SheetHarness() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)}>
        Filters
      </button>
      <FilterSheet open={open} onClose={() => setOpen(false)} resultLabel="8 results">
        <p>filter content</p>
      </FilterSheet>
    </>
  );
}

describe("FilterSheet", () => {
  it("is absent until opened", () => {
    render(<SheetHarness />);
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("opens as a dialog, locks page scroll, and the show button closes it and returns focus", async () => {
    const user = userEvent.setup();
    render(<SheetHarness />);
    const trigger = screen.getByRole("button", { name: "Filters" });
    await user.click(trigger);
    const dialog = screen.getByRole("dialog", { name: "Filters" });
    expect(within(dialog).getByText("filter content")).toBeInTheDocument();
    expect(document.body.style.overflow).toBe("hidden");
    await user.click(within(dialog).getByRole("button", { name: "Show 8 results" }));
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(document.body.style.overflow).not.toBe("hidden");
    expect(trigger).toHaveFocus();
  });

  it("closes with Escape and with the close button", async () => {
    const user = userEvent.setup();
    render(<SheetHarness />);
    await user.click(screen.getByRole("button", { name: "Filters" }));
    fireEvent.keyDown(document, { key: "Escape" });
    expect(screen.queryByRole("dialog")).toBeNull();
    await user.click(screen.getByRole("button", { name: "Filters" }));
    await user.click(screen.getByRole("button", { name: "Close filters" }));
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("closes when the phone Back button is pressed", async () => {
    mockPhone(true);
    const user = userEvent.setup();
    render(<SheetHarness />);
    await user.click(screen.getByRole("button", { name: "Filters" }));
    expect(screen.getByRole("dialog", { name: "Filters" })).toBeInTheDocument();
    history.back();
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  });
});
