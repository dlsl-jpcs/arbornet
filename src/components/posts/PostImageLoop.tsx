"use client";

import { useSlideshow } from "@/components/ui/useSlideshow";

/*
 * Decorative image loop that fills its parent (the full-height left column on the posts pages).
 * Drop photos in /public/rail and set `src` (e.g. "/rail/1.jpg"); slides without one
 * render a tinted placeholder.
 */
const SLIDES: { src?: string; tint: string }[] = [
  { tint: "bg-ph-plant" },
  { tint: "bg-ph-animal" },
  { tint: "bg-ph-plant" },
  { tint: "bg-ph-animal" },
];

export function PostImageLoop({ intervalMs = 5000 }: { intervalMs?: number }) {
  const index = useSlideshow(SLIDES.length, intervalMs);
  return (
    <div aria-hidden="true" className="relative h-full w-full overflow-hidden">
      {SLIDES.map((s, i) => (
        <div
          key={i}
          className={`absolute inset-0 bg-cover bg-center transition-opacity duration-[1400ms] ease-in-out motion-reduce:transition-none ${
            s.tint
          } ${i === index ? "opacity-100" : "opacity-0"}`}
          style={s.src ? { backgroundImage: `url(${s.src})` } : undefined}
        />
      ))}
    </div>
  );
}
