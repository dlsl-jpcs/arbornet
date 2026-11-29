import { render, screen } from "@testing-library/react";
import { Button } from "@/components/ui/Button";
import { PhotoPlaceholder } from "@/components/ui/PhotoPlaceholder";
import { Wordmark } from "@/components/brand/Wordmark";

describe("Button", () => {
  it("renders a link when given href", () => {
    render(<Button href="/species">Explore species</Button>);
    expect(screen.getByRole("link", { name: "Explore species" })).toHaveAttribute("href", "/species");
  });

  it("renders a type=button element without href", () => {
    render(<Button>Send</Button>);
    expect(screen.getByRole("button", { name: "Send" })).toHaveAttribute("type", "button");
  });

  it("omits the arrow icon when arrow is false", () => {
    const { container } = render(<Button arrow={false}>Search plants</Button>);
    expect(container.querySelector("svg")).toBeNull();
  });
});

describe("Wordmark", () => {
  it("is announced as ArborNet", () => {
    render(<Wordmark size="display" surface="light" />);
    expect(screen.getByRole("img", { name: "ArborNet" })).toBeInTheDocument();
  });
});

describe("PhotoPlaceholder", () => {
  it("names the animal placeholder", () => {
    render(<PhotoPlaceholder kind="animal" />);
    expect(screen.getByRole("img", { name: "Animal photo placeholder" })).toBeInTheDocument();
  });
});
