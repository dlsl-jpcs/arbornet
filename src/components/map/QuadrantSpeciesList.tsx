import Link from "next/link";
import { Icon } from "@/components/ui/Icon";
import type { Quadrant } from "@/data/types";

/** Name, blurb, plant/animal counts and the linked species list, shared by the card and the sheet. */
export function QuadrantSpeciesList({ quadrant, headingId }: { quadrant: Quadrant; headingId: string }) {
  const plants = quadrant.species.filter((s) => s.kind === "plants").length;
  const animals = quadrant.species.length - plants;
  return (
    <>
      <h2 id={headingId} className="font-heading text-xl font-bold leading-tight text-primary">
        {quadrant.name}
      </h2>
      <p className="mt-1 text-sm text-muted">{quadrant.blurb}</p>
      <p className="eyebrow mt-3 text-accent">
        {plants} {plants === 1 ? "plant" : "plants"} · {animals} {animals === 1 ? "animal" : "animals"}
      </p>
      <p className="mt-1 text-sm font-semibold text-primary">
        Total recorded: <span className="tabular-nums">{quadrant.total}</span>
      </p>
      {quadrant.species.length === 0 ? (
        <p className="mt-3 text-sm text-muted">No species recorded here yet.</p>
      ) : (
        <ul aria-label={`Species in the ${quadrant.name}`} className="mt-2 divide-y divide-line">
          {quadrant.species.map((s) => (
            <li key={s.slug}>
              <Link
                href={`/species/${s.slug}`}
                className="flex min-h-11 items-center gap-3 py-2 hover:text-link"
              >
                <Icon name={s.kind === "plants" ? "leaf" : "paw"} size={18} className="shrink-0 text-accent" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-heading text-[0.9375rem] font-semibold text-primary">{s.commonName}</span>
                  <i className="block truncate text-[0.8125rem] text-muted">{s.scientificName}</i>
                </span>
                <span className="shrink-0 text-right font-heading text-[0.9375rem] font-semibold tabular-nums text-primary">
                  {s.count}
                  <span className="sr-only"> recorded</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
