import { StrictMode } from "react";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ContactForm } from "@/components/home/ContactForm";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SpeciesSplit } from "@/components/home/SpeciesSplit";
import { SpeciesShowcase } from "@/components/home/SpeciesShowcase";
import { AnalyticsPanel } from "@/components/home/AnalyticsPanel";
import { SectionBoundary } from "@/components/layout/SectionBoundary";
import { formatPostDate } from "@/data/format";
import { generateStaticParams } from "@/app/species/[slug]/page";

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

const analytics = {
  plants: { total: 86, groupLabel: "By family", groups: [{ name: "Fabaceae", count: 14 }], status: [] },
  animals: { total: 42, groupLabel: "By class", groups: [{ name: "Birds", count: 21 }], status: [] },
};

afterEach(() => mockPhone(false));

it("pre-generates species detail stubs so the showcase caption never 404s", async () => {
  const params = await generateStaticParams();
  expect(params).toContainEqual({ slug: "narra" });
});

it("clears an earlier success message when the next submit has errors", async () => {
  const user = userEvent.setup();
  render(<ContactForm send={async () => ({ ok: true as const })} />);
  await user.type(screen.getByLabelText("Name"), "CJ");
  await user.type(screen.getByLabelText("Email"), "cj@example.com");
  await user.type(screen.getByLabelText("Message"), "Hi");
  await user.click(screen.getByRole("button", { name: /Send message/ }));
  await screen.findByText(/Message sent/);
  await user.click(screen.getByRole("button", { name: /Send message/ }));
  expect(screen.getByText("Enter your name")).toBeInTheDocument();
  expect(screen.queryByText(/Message sent/)).not.toBeInTheDocument();
});

it("closes the phone menu when the browser goes back", async () => {
  mockPhone(true);
  const user = userEvent.setup();
  render(<SiteHeader />);
  await user.click(screen.getByRole("button", { name: "Open menu" }));
  expect(screen.getByRole("dialog", { name: "Site menu" })).toBeInTheDocument();
  history.back();
  await waitFor(() => expect(screen.queryByRole("dialog", { name: "Site menu" })).not.toBeInTheDocument());
});

it("keeps the phone analytics sheet open under StrictMode double effects", async () => {
  mockPhone(true);
  const user = userEvent.setup();
  render(
    <StrictMode>
      <SpeciesSplit analytics={analytics} />
    </StrictMode>,
  );
  await user.click(within(screen.getByRole("region", { name: "Plants" })).getByRole("button", { name: /View analytics/ }));
  await new Promise((r) => setTimeout(r, 50));
  expect(screen.getByRole("dialog", { name: "Plants analytics" })).toBeInTheDocument();
});

it("keeps base focus styles in the base layer so pills stay round", () => {
  const css = readFileSync(resolve(process.cwd(), "src/app/globals.css"), "utf8");
  expect(css).toMatch(/@layer base\s*{[\s\S]*:focus-visible/);
  expect(css).not.toContain("border-radius: 4px");
});

it("formats full ISO timestamps in Philippine time", () => {
  expect(formatPostDate("2026-12-03")).toBe("Dec 3, 2026");
  expect(formatPostDate("2026-12-02T20:00:00Z")).toBe("Dec 3, 2026");
});

it("renders the showcase when one kind has no species", () => {
  render(
    <SpeciesShowcase
      featured={{ plants: [{ slug: "narra", commonName: "Narra", scientificName: "Pterocarpus indicus", kind: "plants", taxonomy: { top: "T", class: "C", order: "O", family: "F", genus: "G" }, photoAspect: 1 }], animals: [] }}
    />,
  );
  expect(screen.getByRole("link", { name: /Narra/ })).toBeInTheDocument();
  expect(screen.queryByRole("radio", { name: "Animals" })).not.toBeInTheDocument();
});

it("renders analytics with no groups without NaN widths", () => {
  render(<AnalyticsPanel kind="plants" data={{ total: 0, groupLabel: "By family", groups: [], status: [] }} onClose={() => {}} />);
  expect(screen.getByText("No data yet")).toBeInTheDocument();
});

it("shows a section fallback instead of crashing the page", () => {
  const Boom = () => {
    throw new Error("api down");
  };
  vi.spyOn(console, "error").mockImplementation(() => {});
  render(
    <SectionBoundary name="Posts">
      <Boom />
    </SectionBoundary>,
  );
  expect(screen.getByText("Posts couldn’t load right now.")).toBeInTheDocument();
});
