"use client";

import { useCallback, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { PhotoPlaceholder } from "@/components/ui/PhotoPlaceholder";
import type { Kind, KindAnalytics } from "@/data/types";
import { AnalyticsPanel } from "./AnalyticsPanel";
import { useBackToClose } from "@/components/layout/useBackToClose";

const HALVES: {
  kind: Kind;
  title: string;
  eyebrow: string;
  blurb: string;
  cta: string;
  icon: "leaf" | "paw";
}[] = [
  {
    kind: "plants",
    title: "Plants",
    eyebrow: "01 — Flora",
    blurb: "Trees, shrubs, ferns and flowering plants recorded across the Arboretum.",
    cta: "Search plants",
    icon: "leaf",
  },
  {
    kind: "animals",
    title: "Animals",
    eyebrow: "02 — Fauna",
    blurb: "Birds, insects, reptiles and mammals that live in or pass through the Arboretum.",
    cta: "Search animals",
    icon: "paw",
  },
];

export function SpeciesSplit({ analytics }: { analytics: Record<Kind, KindAnalytics> }) {
  const [open, setOpen] = useState<Kind | null>(null);
  const close = useCallback(() => setOpen(null), []);
  const requestClose = useBackToClose(open !== null, close, "analytics");

  return (
    <section aria-label="Browse by kind" className="relative grid md:grid-cols-2">
      {HALVES.map((h) => (
        <section
          key={h.kind}
          aria-label={h.title}
          className="on-dark relative isolate flex min-h-[75svh] items-end overflow-hidden text-on-dark md:aspect-square md:min-h-0 lg:max-h-[720px]"
        >
          <PhotoPlaceholder kind={h.kind === "plants" ? "plant" : "animal"} hideContent className="absolute inset-0 -z-20" />
          {/* Ink tint in Multiply: text contrast never drops below the ink's own. */}
          <div
            aria-hidden="true"
            className={`absolute inset-0 -z-10 mix-blend-multiply ${h.kind === "plants" ? "bg-plants" : "bg-animals"}`}
          />
          <Icon
            name={h.icon}
            size={460}
            className="pointer-events-none absolute -right-14 -top-10 -z-10 size-[300px] opacity-[0.09] md:size-[460px]"
          />
          <div className="flex w-full flex-col gap-[18px] px-5 pb-9 md:gap-6 md:px-10 md:pb-14 lg:px-20 lg:pb-20">
            <p className="eyebrow">{h.eyebrow}</p>
            <h2 className="font-heading text-display font-extrabold uppercase leading-none tracking-[-0.01em]">{h.title}</h2>
            <p className="max-w-[460px] text-lead leading-[1.6]">{h.blurb}</p>
            <div className="flex flex-col gap-3 pt-1.5 sm:flex-row sm:gap-4">
              <Button href={`/species?kind=${h.kind}`} variant="on-dark" arrow={false} className="w-full sm:w-auto">
                {h.cta}
              </Button>
              <Button
                variant="on-dark-outline"
                className="w-full sm:w-auto"
                aria-expanded={open === h.kind}
                aria-haspopup="dialog"
                onClick={() => setOpen(h.kind)}
              >
                View analytics
              </Button>
            </div>
          </div>
        </section>
      ))}
      {open && <AnalyticsPanel kind={open} data={analytics[open]} onClose={requestClose} />}
    </section>
  );
}
