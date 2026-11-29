/** Name search for the Species page. Pure and client-safe: no server-only imports. */

export function normalizeText(s: string): string {
  return s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

function editDistance(a: string, b: string): number {
  if (a === b) return 0;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const row = [i];
    for (let j = 1; j <= b.length; j++) {
      row[j] = Math.min(prev[j] + 1, row[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    prev = row;
  }
  return prev[b.length];
}

/** How many typos a query of this length may contain. Short queries get none. */
function typoBudget(length: number): number {
  if (length >= 7) return 2;
  if (length >= 4) return 1;
  return 0;
}

/**
 * 0 exact · 1 starts with · 2 a word starts with · 3 contains · 4 typo-tolerant.
 * `null` means no match.
 */
export function matchTier(query: string, name: string): number | null {
  const q = normalizeText(query);
  const n = normalizeText(name);
  if (!q || !n) return null;
  if (n === q) return 0;
  if (n.startsWith(q)) return 1;
  if (n.split(" ").some((w) => w.startsWith(q))) return 2;
  if (n.includes(q)) return 3;
  const budget = typoBudget(q.length);
  if (budget > 0 && [n, ...n.split(" ")].some((candidate) => editDistance(q, candidate) <= budget)) return 4;
  return null;
}

/** Items that match, best first. An item's score is its best-matching name. */
export function rankMatches<T>(query: string, items: T[], namesOf: (item: T) => string[]): T[] {
  if (!normalizeText(query)) return [];
  const scored: { item: T; tier: number; length: number; name: string }[] = [];
  for (const item of items) {
    let best: { tier: number; length: number; name: string } | null = null;
    for (const raw of namesOf(item)) {
      const tier = matchTier(query, raw);
      if (tier === null) continue;
      const name = normalizeText(raw);
      if (!best || tier < best.tier || (tier === best.tier && name.length < best.length)) {
        best = { tier, length: name.length, name };
      }
    }
    if (best) scored.push({ item, ...best });
  }
  scored.sort((a, b) => a.tier - b.tier || a.length - b.length || a.name.localeCompare(b.name));
  return scored.map((s) => s.item);
}
