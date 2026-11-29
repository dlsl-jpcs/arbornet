/** Pure layout maths for the Pinterest-style grid. */

/** `aspect` and `bodyH` give an estimate; `height` is the real measured height, once known. */
export type MasonryItem = { aspect: number; bodyH: number; height?: number };
export type MasonryPosition = { x: number; y: number; w: number; h: number };

/** 2 columns on phones, 3 on tablets, 4 on desktop — measured on the grid's own width. */
export function columnsFor(width: number): 2 | 3 | 4 {
  if (width < 700) return 2;
  if (width < 960) return 3;
  return 4;
}

/**
 * Places each card in the currently shortest column (leftmost on ties), so cards stay in
 * reading order. A card is as tall as its photo (width ÷ aspect) plus a fixed-height body.
 */
export function layoutMasonry(
  items: MasonryItem[],
  width: number,
  cols: number,
  gap: number,
): { positions: MasonryPosition[]; height: number } {
  if (!items.length || width <= 0) return { positions: [], height: 0 };
  const colW = (width - gap * (cols - 1)) / cols;
  const bottoms = new Array<number>(cols).fill(0);
  const positions = items.map(({ aspect, bodyH, height }) => {
    let col = 0;
    for (let i = 1; i < cols; i++) if (bottoms[i] < bottoms[col]) col = i;
    const y = bottoms[col];
    const h = height ?? colW / (aspect > 0 ? aspect : 1) + bodyH;
    bottoms[col] = y + h + gap;
    return { x: col * (colW + gap), y, w: colW, h };
  });
  return { positions, height: Math.max(...bottoms) - gap };
}
