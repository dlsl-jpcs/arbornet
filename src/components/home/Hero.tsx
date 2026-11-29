import Link from "next/link";
import { Wordmark } from "@/components/brand/Wordmark";
import { Button } from "@/components/ui/Button";
import type { HomeStats, Kind, Species } from "@/data/types";
import { SpeciesShowcase } from "./SpeciesShowcase";

type Props = { stats: HomeStats; featured: Record<Kind, Species[]> };

export function Hero({ stats, featured }: Props) {
  const items = [
    [stats.total, "species", "species recorded"],
    [stats.plants, "plants", "plants"],
    [stats.animals, "animals", "animals"],
  ] as const;
  return (
    <section id="hero" aria-label="Introduction" className="container-site pb-12 pt-[76px] md:pb-16 lg:pb-[88px] lg:pt-28">
      <div className="grid gap-10 lg:grid-cols-[600px_1fr] lg:items-center lg:gap-20">
        <div className="flex flex-col gap-7 lg:gap-9">
          <h1>
            <Wordmark size="display" />
          </h1>
          <p className="max-w-[540px] text-lead leading-[1.6]">
            Explore the living collection of the De La Salle Lipa Arboretum — every plant and animal recorded on
            its grounds.
          </p>
          <div className="flex flex-col items-center gap-[18px] sm:items-start">
            <Button href="/species" className="w-full sm:w-auto">
              Explore species
            </Button>
            <Link
              href="/publications"
              className="font-heading text-[0.9375rem] font-semibold text-link underline-offset-4 hover:underline"
            >
              Browse publications →
            </Link>
          </div>
          <dl className="grid grid-cols-3 border-t border-line pt-6 sm:flex sm:gap-14 lg:pt-7">
            {items.map(([n, short, long]) => (
              <div key={short} className="flex flex-col-reverse gap-1.5">
                <dt className="text-sm text-muted">
                  <span className="sm:hidden">{short}</span>
                  <span className="hidden sm:inline">{long}</span>
                </dt>
                <dd className="font-heading text-[2.125rem] font-bold leading-none tracking-[-0.005em]">{n}</dd>
              </div>
            ))}
          </dl>
        </div>
        <SpeciesShowcase featured={featured} />
      </div>
    </section>
  );
}
