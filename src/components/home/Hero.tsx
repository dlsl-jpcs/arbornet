import Link from "next/link";
import { Wordmark } from "@/components/brand/Wordmark";
import { Button } from "@/components/ui/Button";
import type { HomeStats } from "@/data/types";
import { HeroBackground } from "./HeroBackground";

type Props = { stats: HomeStats };

export function Hero({ stats }: Props) {
  const items = [
    [stats.total, "species", "species recorded"],
    [stats.plants, "plants", "plants"],
    [stats.animals, "animals", "animals"],
  ] as const;
  return (
    <section
      id="hero"
      aria-label="Introduction"
      className="on-dark relative isolate flex min-h-svh items-center text-on-dark"
    >
      <HeroBackground />
      <div className="container-site w-full pb-12 pt-[76px] md:pb-16 lg:pb-[88px] lg:pt-28">
        <div className="flex max-w-[600px] flex-col gap-7 lg:gap-9">
          <h1>
            <Wordmark size="display" surface="dark" />
          </h1>
          <p className="max-w-[540px] text-lead leading-[1.6]">
            Explore the living collection of the De La Salle Lipa Arboretum — every plant and animal recorded on
            its grounds.
          </p>
          <div className="flex flex-col items-center gap-[18px] sm:w-fit">
            <Button href="/species" variant="on-dark" className="w-full sm:w-auto">
              Explore species
            </Button>
            <Link
              href="/publications"
              className="font-heading text-[0.9375rem] font-semibold text-on-dark underline-offset-4 hover:underline"
            >
              Browse publications →
            </Link>
          </div>
          <dl className="grid grid-cols-3 border-t border-on-dark/30 pt-6 sm:flex sm:gap-14 lg:pt-7">
            {items.map(([n, short, long]) => (
              <div key={short} className="flex flex-col-reverse gap-1.5">
                <dt className="text-sm text-on-dark/80">
                  <span className="sm:hidden">{short}</span>
                  <span className="hidden sm:inline">{long}</span>
                </dt>
                <dd className="font-heading text-[2.125rem] font-bold leading-none tracking-[-0.005em]">{n}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
