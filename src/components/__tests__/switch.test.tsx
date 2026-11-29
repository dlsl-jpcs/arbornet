import { useState } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { SegmentedSwitch } from "@/components/ui/SegmentedSwitch";

type K = "plants" | "animals";
const options = [
  { value: "plants", label: "Plants", icon: "leaf" },
  { value: "animals", label: "Animals", icon: "paw" },
] as const;

function Harness({ onChange }: { onChange?: (v: K) => void }) {
  const [value, setValue] = useState<K>("plants");
  return (
    <SegmentedSwitch
      label="Show plants or animals"
      options={options}
      value={value}
      onChange={(v) => {
        setValue(v);
        onChange?.(v);
      }}
    />
  );
}

const radio = (name: string) => screen.getByRole("radio", { name });

describe("SegmentedSwitch", () => {
  it("renders a radiogroup with the active option checked", () => {
    render(<Harness />);
    expect(screen.getByRole("radiogroup", { name: "Show plants or animals" })).toBeInTheDocument();
    expect(radio("Plants")).toHaveAttribute("aria-checked", "true");
    expect(radio("Animals")).toHaveAttribute("aria-checked", "false");
  });

  it("selects on click", async () => {
    const onChange = vi.fn();
    render(<Harness onChange={onChange} />);
    await userEvent.setup().click(radio("Animals"));
    expect(onChange).toHaveBeenCalledWith("animals");
    expect(radio("Animals")).toHaveAttribute("aria-checked", "true");
  });

  it("keeps only the checked option in the tab order", () => {
    render(<Harness />);
    expect(radio("Plants")).toHaveAttribute("tabindex", "0");
    expect(radio("Animals")).toHaveAttribute("tabindex", "-1");
  });

  it("moves selection and focus with the arrow keys, wrapping at the ends", async () => {
    const user = userEvent.setup();
    render(<Harness />);
    await user.tab();
    expect(radio("Plants")).toHaveFocus();
    await user.keyboard("{ArrowRight}");
    expect(radio("Animals")).toHaveAttribute("aria-checked", "true");
    expect(radio("Animals")).toHaveFocus();
    await user.keyboard("{ArrowRight}");
    expect(radio("Plants")).toHaveFocus();
    await user.keyboard("{ArrowLeft}");
    expect(radio("Animals")).toHaveFocus();
    await user.keyboard("{ArrowUp}");
    expect(radio("Plants")).toHaveAttribute("aria-checked", "true");
    await user.keyboard("{ArrowDown}");
    expect(radio("Animals")).toHaveAttribute("aria-checked", "true");
  });

  it("jumps to the first and last option with Home and End", async () => {
    const user = userEvent.setup();
    render(<Harness />);
    await user.tab();
    await user.keyboard("{End}");
    expect(radio("Animals")).toHaveFocus();
    await user.keyboard("{Home}");
    expect(radio("Plants")).toHaveFocus();
    expect(radio("Plants")).toHaveAttribute("aria-checked", "true");
  });
});
