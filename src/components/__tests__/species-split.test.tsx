import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { SpeciesSplit } from "@/components/home/SpeciesSplit";
import type { KindAnalytics } from "@/data/types";

const analytics: Record<"plants" | "animals", KindAnalytics> = {
  plants: { total: 86, groupLabel: "By family", groups: [{ name: "Fabaceae", count: 14 }], status: [{ label: "Least concern", count: 60 }] },
  animals: { total: 42, groupLabel: "By class", groups: [{ name: "Birds", count: 21 }], status: [{ label: "Least concern", count: 35 }] },
};

describe("SpeciesSplit", () => {
  it("links each half to the filtered species page", () => {
    render(<SpeciesSplit analytics={analytics} />);
    expect(screen.getByRole("link", { name: /Search animals/ })).toHaveAttribute("href", "/species?kind=animals");
    expect(screen.getByRole("link", { name: /Search plants/ })).toHaveAttribute("href", "/species?kind=plants");
  });

  it("opens plants analytics and focuses its close button", async () => {
    const user = userEvent.setup();
    render(<SpeciesSplit analytics={analytics} />);
    const plantsHalf = screen.getByRole("region", { name: "Plants" });
    await user.click(within(plantsHalf).getByRole("button", { name: /View analytics/ }));
    const panel = screen.getByRole("dialog", { name: "Plants analytics" });
    expect(within(panel).getByText("86")).toBeInTheDocument();
    expect(within(panel).getByRole("button", { name: "Close analytics" })).toHaveFocus();
  });

  it("closes on Escape and returns focus to the trigger", async () => {
    const user = userEvent.setup();
    render(<SpeciesSplit analytics={analytics} />);
    const trigger = within(screen.getByRole("region", { name: "Plants" })).getByRole("button", { name: /View analytics/ });
    await user.click(trigger);
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog", { name: "Plants analytics" })).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });
});
