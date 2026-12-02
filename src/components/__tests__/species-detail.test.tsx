import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { SpeciesDetailView } from "@/components/species-detail/SpeciesDetailView";
import type { Species, SpeciesDetail } from "@/data/types";

const species: Species = {
  slug: "narra",
  commonName: "Narra",
  scientificName: "Pterocarpus indicus",
  kind: "plants",
  taxonomy: { top: "Magnoliophyta", class: "Magnoliopsida", order: "Fabales", family: "Fabaceae", genus: "Pterocarpus" },
  photoAspect: 1,
};

const detail: SpeciesDetail = {
  iucn: "Endangered",
  endemicity: "Native",
  gallery: [{ label: "Fruit" }, { label: "Bark" }],
  sections: [
    { title: "Leaves", traits: [{ label: "Shape", value: "Ovate" }], note: "Compound leaves." },
    { title: "Bark", traits: [{ label: "Colour", value: "Not yet documented" }] },
  ],
};

describe("SpeciesDetailView", () => {
  it("shows names, status and the morphology sections", () => {
    render(<SpeciesDetailView species={species} detail={detail} />);
    expect(screen.getByRole("heading", { level: 1, name: "Pterocarpus indicus" })).toBeInTheDocument();
    expect(screen.getByText("Endangered")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Leaves" })).toBeInTheDocument();
    expect(screen.getByText(/Compound leaves/)).toBeInTheDocument();
  });

  it("keeps 3D disabled until the species has a model", () => {
    const { rerender } = render(<SpeciesDetailView species={species} detail={detail} />);
    expect(screen.getByRole("button", { name: "3D" })).toBeDisabled();
    rerender(<SpeciesDetailView species={species} detail={{ ...detail, model: "/models/narra.glb" }} />);
    expect(screen.getByRole("button", { name: "3D" })).toBeEnabled();
  });

  it("swaps the main photo when a thumbnail is chosen and back when chosen again", async () => {
    const user = userEvent.setup();
    render(<SpeciesDetailView species={species} detail={detail} />);
    expect(screen.getByText("Plant photo")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Show fruit photo" }));
    expect(screen.getByText("Fruit photo")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Show fruit photo" }));
    expect(screen.getByText("Plant photo")).toBeInTheDocument();
  });
});
