"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/ui/Icon";
import { PhotoPlaceholder } from "@/components/ui/PhotoPlaceholder";
import type { Kind, Species } from "@/data/types";

type Props = { featured: Record<Kind, Species[]>; intervalMs?: number };

const KINDS: { kind: Kind; label: string; icon: "leaf" | "paw" }[] = [
  { kind: "plants", label: "Plants", icon: "leaf" },
  { kind: "animals", label: "Animals", icon: "paw" },
];

export function SpeciesShowcase({ featured, intervalMs = 6000 }: Props) {
  const [kind, setKind] = useState<Kind>("plants");
  const [index, setIndex] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const swipeStart = useRef<number | null>(null);

  const kinds = KINDS.filter((k) => featured[k.kind].length > 0);
  const activeKind = featured[kind].length ? kind : kinds[0]?.kind;
  const list = activeKind ? featured[activeKind] : [];
  const count = list.length;
  const species = count ? list[index % count] : undefined;

  useEffect(() => {
    if (hovered || focused || count < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => setIndex((i) => (i + 1) % count), intervalMs);
    return () => clearInterval(id);
  }, [hovered, focused, count, intervalMs, kind]);

  function choose(next: Kind) {
    setKind(next);
    setIndex(0);
  }

  function step(delta: number) {
    if (count) setIndex((i) => (i + delta + count) % count);
  }

  if (!species || !activeKind) return null;

  return (
    <section
      aria-label="Featured species"
      className="flex flex-col gap-4 md:gap-5"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setFocused(false);
      }}
    >
      <div
        role="radiogroup"
        aria-label="Show plants or animals"
        className="inline-flex w-fit gap-1 rounded-full bg-subtle p-1"
      >
        {kinds.map((k) => {
          const on = k.kind === activeKind;
          return (
            <button
              key={k.kind}
              type="button"
              role="radio"
              aria-checked={on}
              onClick={() => choose(k.kind)}
              className={`inline-flex min-h-11 items-center gap-2 rounded-full px-5 font-heading font-semibold transition-colors ${
                on ? "bg-action text-on-dark" : "text-primary hover:bg-card/60"
              }`}
            >
              <Icon name={k.icon} size={18} />
              {k.label}
            </button>
          );
        })}
      </div>

      <div className="relative">
        <div
          className="aspect-[4/5] touch-pan-y overflow-hidden rounded-3xl lg:aspect-[520/560] lg:rounded-[28px]"
          onPointerDown={(e) => {
            swipeStart.current = e.clientX;
          }}
          onPointerUp={(e) => {
            if (swipeStart.current === null) return;
            const dx = e.clientX - swipeStart.current;
            swipeStart.current = null;
            if (Math.abs(dx) > 40) step(dx < 0 ? 1 : -1);
          }}
        >
          <PhotoPlaceholder key={species.slug} kind={activeKind === "plants" ? "plant" : "animal"} className="h-full w-full" />
        </div>

        <Link
          href={`/species/${species.slug}`}
          className="mt-4 flex items-center justify-between gap-5 rounded-2xl lg:absolute lg:bottom-5 lg:left-5 lg:mt-0 lg:bg-card lg:px-5 lg:py-4 lg:shadow-[0_12px_32px_rgba(90,74,59,0.14)]"
        >
          <span className="min-w-0">
            <span className="block font-heading text-xl font-semibold leading-snug text-primary">
              {species.commonName}
            </span>
            <span className="block break-words text-[0.9375rem] italic leading-snug text-muted">
              {species.scientificName}
            </span>
          </span>
          <span className="grid size-11 shrink-0 place-items-center rounded-full border border-line text-primary lg:border-0">
            <Icon name="arrow-right" size={20} />
          </span>
        </Link>
      </div>

      <div className="flex justify-center lg:justify-start">
        {list.map((s, i) => {
          const active = i === index % count;
          return (
            <button
              key={s.slug}
              type="button"
              aria-label={`Show ${s.commonName}`}
              aria-current={active ? "true" : undefined}
              onClick={() => setIndex(i)}
              className="grid size-11 place-items-center lg:first:-ml-3.5"
            >
              <span
                className={`block h-2 rounded-full transition-all ${active ? "w-6 bg-action" : "w-2 bg-moss"}`}
              />
            </button>
          );
        })}
      </div>
    </section>
  );
}
