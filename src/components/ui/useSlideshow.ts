"use client";

import { useEffect, useState } from "react";

/** Index that advances every `intervalMs`; stays on slide 0 for reduced-motion users. */
export function useSlideshow(count: number, intervalMs: number) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (count < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => setIndex((i) => (i + 1) % count), intervalMs);
    return () => clearInterval(id);
  }, [count, intervalMs]);

  return index;
}
