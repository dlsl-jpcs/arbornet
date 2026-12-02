"use client";

import Image from "next/image";
import { useSlideshow } from "@/components/ui/useSlideshow";

/*
 * Six rotating hero backgrounds. Drop real photos in /public/hero and set `src`
 * (e.g. "/hero/1.jpg"); slides without one render a tinted placeholder.
 */
const SLIDES: { src?: string; alt: string; tint: string }[] = [
  { alt: "", tint: "bg-ph-plant" },
  { alt: "", tint: "bg-ph-animal" },
  { alt: "", tint: "bg-ph-plant" },
  { alt: "", tint: "bg-ph-animal" },
  { alt: "", tint: "bg-ph-plant" },
  { alt: "", tint: "bg-ph-animal" },
];

export function HeroBackground({ intervalMs = 6000 }: { intervalMs?: number }) {
  const index = useSlideshow(SLIDES.length, intervalMs);

  return (
    <div aria-hidden="true" className="absolute inset-0 -z-10 overflow-hidden">
      {SLIDES.map((s, i) => (
        <div
          key={i}
          className={`absolute inset-0 transition-opacity duration-[1400ms] ease-in-out motion-reduce:transition-none ${
            s.tint
          } ${i === index ? "opacity-100" : "opacity-0"}`}
        >
          {s.src && <Image src={s.src} alt={s.alt} fill sizes="100vw" priority={i === 0} className="object-cover" />}
        </div>
      ))}
      {/* Dark scrim, heaviest behind the text, so copy stays readable on any photo. */}
      <div className="absolute inset-0 bg-[#241d16]/55 lg:bg-gradient-to-r lg:from-[#241d16]/80 lg:via-[#241d16]/55 lg:to-[#241d16]/25" />
    </div>
  );
}
