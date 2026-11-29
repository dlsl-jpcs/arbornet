import { columnsFor, layoutMasonry } from "@/lib/masonry";

describe("columnsFor", () => {
  it("uses 2, 3 or 4 columns by container width", () => {
    expect(columnsFor(320)).toBe(2);
    expect(columnsFor(699)).toBe(2);
    expect(columnsFor(700)).toBe(3);
    expect(columnsFor(959)).toBe(3);
    expect(columnsFor(960)).toBe(4);
    expect(columnsFor(1200)).toBe(4);
  });
});

describe("layoutMasonry", () => {
  const square = { aspect: 1, bodyH: 100 };

  it("fills columns left to right, then row by row", () => {
    const { positions, height } = layoutMasonry([square, square, square, square], 232, 2, 16);
    // column width (232 - 16) / 2 = 108; card height 108 + 100 = 208
    expect(positions).toEqual([
      { x: 0, y: 0, w: 108, h: 208 },
      { x: 124, y: 0, w: 108, h: 208 },
      { x: 0, y: 224, w: 108, h: 208 },
      { x: 124, y: 224, w: 108, h: 208 },
    ]);
    expect(height).toBe(432);
  });

  it("puts each card in the currently shortest column", () => {
    const tall = { aspect: 0.5, bodyH: 0 }; // 216 high
    const wide = { aspect: 2, bodyH: 0 }; // 54 high
    const { positions, height } = layoutMasonry([tall, wide, wide], 232, 2, 16);
    expect(positions[1]).toMatchObject({ x: 124, y: 0 });
    expect(positions[2]).toMatchObject({ x: 124, y: 70 });
    expect(height).toBe(216);
  });

  it("uses a measured height instead of the estimate when one is given", () => {
    const { positions, height } = layoutMasonry([{ aspect: 1, bodyH: 100, height: 500 }, square, square], 232, 2, 16);
    expect(positions[0]).toMatchObject({ h: 500 });
    // item 1 fills column 2, item 2 goes under it (its column is still shorter than 516)
    expect(positions[2]).toMatchObject({ x: 124, y: 224 });
    expect(height).toBe(500);
  });

  it("returns an empty layout for no items or no width", () => {
    expect(layoutMasonry([], 600, 3, 24)).toEqual({ positions: [], height: 0 });
    expect(layoutMasonry([square], 0, 2, 16)).toEqual({ positions: [], height: 0 });
  });

  it("keeps card order: later cards never come before earlier ones in their column", () => {
    const items = Array.from({ length: 12 }, (_, i) => ({ aspect: [0.8, 1, 0.667, 1.333][i % 4], bodyH: 120 }));
    const { positions } = layoutMasonry(items, 1200, 4, 24);
    const byColumn = new Map<number, number[]>();
    positions.forEach((p, i) => byColumn.set(p.x, [...(byColumn.get(p.x) ?? []), i]));
    for (const indexes of byColumn.values()) expect(indexes).toEqual([...indexes].sort((a, b) => a - b));
  });
});
