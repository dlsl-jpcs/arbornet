import { act, render, screen } from "@testing-library/react";
import { Masonry } from "@/components/species/Masonry";

const items = ["a", "b", "c", "d"].map((key) => ({ key, aspect: 1, bodyH: 100, node: <span>card {key}</span> }));

type Observed = { cb: ResizeObserverCallback; targets: Element[]; disconnected: boolean };
let observers: Observed[] = [];

class FakeResizeObserver {
  private record: Observed;
  constructor(cb: ResizeObserverCallback) {
    this.record = { cb, targets: [], disconnected: false };
    observers.push(this.record);
  }
  observe(el: Element) {
    this.record.targets.push(el);
  }
  unobserve() {}
  disconnect() {
    this.record.disconnected = true;
  }
}

/** The observer watching the list itself (for width), and the one watching the cards (for heights). */
const listObserver = () => observers.find((o) => o.targets.some((t) => t.tagName === "UL"));
const cardObserver = () => observers.find((o) => o.targets.some((t) => t.tagName === "LI"));

afterEach(() => {
  vi.unstubAllGlobals();
  observers = [];
});

function measureWidth(width: number) {
  act(() => {
    listObserver()?.cb([{ contentRect: { width } } as ResizeObserverEntry], {} as ResizeObserver);
  });
}

describe("Masonry", () => {
  it("renders a labelled list of cards in the given order before it is measured", () => {
    render(<Masonry label="Results" items={items} />);
    const list = screen.getByRole("list", { name: "Results" });
    expect(screen.getAllByRole("listitem").map((li) => li.textContent)).toEqual(["card a", "card b", "card c", "card d"]);
    expect(list).not.toHaveStyle({ position: "relative" });
  });

  it("renders an empty list without crashing", () => {
    render(<Masonry label="Results" items={[]} />);
    expect(screen.getByRole("list", { name: "Results" })).toBeEmptyDOMElement();
  });

  it("positions cards absolutely once it knows its width, keeping DOM order", () => {
    vi.stubGlobal("ResizeObserver", FakeResizeObserver);
    render(<Masonry label="Results" items={items} />);
    measureWidth(700);
    const cards = screen.getAllByRole("listitem");
    expect(cards.map((li) => li.textContent)).toEqual(["card a", "card b", "card c", "card d"]);
    // 3 columns at 700px with a 24px gap: (700 - 48) / 3 each
    const colW = (700 - 48) / 3;
    expect(cards[0]).toHaveStyle({ position: "absolute", left: "0px", top: "0px" });
    expect(parseFloat(cards[1].style.left)).toBeCloseTo(colW + 24, 1);
    expect(parseFloat(cards[3].style.left)).toBeCloseTo(0, 1); // fourth card starts a new row in column 1
    expect(parseFloat(cards[3].style.top)).toBeGreaterThan(0);
    expect(screen.getByRole("list", { name: "Results" })).toHaveStyle({ position: "relative" });
  });

  it("re-flows around a card whose real height differs from the estimate", () => {
    vi.stubGlobal("ResizeObserver", FakeResizeObserver);
    render(<Masonry label="Results" items={items} />);
    measureWidth(700);
    const cards = screen.getAllByRole("listitem");
    const colW = (700 - 48) / 3;
    expect(parseFloat(cards[3].style.left)).toBeCloseTo(0, 1); // under card a while all estimates are equal
    act(() => {
      cardObserver()?.cb(
        [{ target: cards[0], contentRect: { height: 600 }, borderBoxSize: [{ blockSize: 600 }] } as unknown as ResizeObserverEntry],
        {} as ResizeObserver,
      );
    });
    // card a is now the tallest, so card d moves under the shortest column instead (card b)
    expect(parseFloat(screen.getAllByRole("listitem")[3].style.left)).toBeCloseTo(colW + 24, 1);
  });

  it("stops observing when it unmounts", () => {
    vi.stubGlobal("ResizeObserver", FakeResizeObserver);
    const { unmount } = render(<Masonry label="Results" items={items} />);
    measureWidth(700);
    expect(observers.some((o) => o.disconnected)).toBe(false);
    unmount();
    expect(observers.length).toBeGreaterThan(0);
    expect(observers.every((o) => o.disconnected)).toBe(true);
  });
});
