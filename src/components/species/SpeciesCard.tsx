import Link from "next/link";
import { PhotoPlaceholder } from "@/components/ui/PhotoPlaceholder";
import type { Species } from "@/data/types";

/** `note` replaces the family line (e.g. "3 of 4 traits match" in description search). */
export function SpeciesCard({ species, href, note }: { species: Species; href: string; note?: string }) {
  return (
    <Link
      href={href}
      className="group flex w-full flex-col overflow-hidden rounded-[20px] border border-line bg-card motion-safe:transition motion-safe:duration-200 motion-safe:hover:-translate-y-0.5 hover:shadow-[0_12px_32px_rgba(90,74,59,0.14)]"
    >
      <div aria-hidden="true" className="aspect-[4/3] shrink-0">
        <PhotoPlaceholder kind={species.kind === "plants" ? "plant" : "animal"} className="h-full w-full" />
      </div>
      <div className="flex flex-col gap-1 px-4 pb-4 pt-3 sm:px-5 sm:pb-5 sm:pt-4">
        <span className="line-clamp-2 break-words font-heading text-base font-semibold leading-snug text-primary group-hover:text-link sm:text-xl">
          {species.commonName}
        </span>
        <i className="line-clamp-1 text-sm text-muted sm:text-[0.9375rem]">{species.scientificName}</i>
        <span className={`pt-1 text-[0.8125rem] sm:text-sm ${note ? "font-heading font-semibold text-accent" : "text-muted"}`}>
          {note ?? species.taxonomy.family}
        </span>
      </div>
    </Link>
  );
}
