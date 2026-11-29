import Link from "next/link";
import { PhotoPlaceholder } from "@/components/ui/PhotoPlaceholder";
import { describeCount, rankLabel } from "@/data/taxonomy";
import type { Kind, Taxon } from "@/data/types";
import { isPlainClick } from "./plainClick";

/** Estimated body height, used by the grid until each card's real height is measured. */
export const TAXON_BODY_H = 148;

type Props = { taxon: Taxon; kind: Kind; href: string; onSelect: (taxon: Taxon) => void };

/** A group in the taxonomic tree. A plain click drills in; modified clicks open the link normally. */
export function TaxonCard({ taxon, kind, href, onSelect }: Props) {
  return (
    <Link
      href={href}
      onClick={(e) => {
        if (!isPlainClick(e)) return;
        e.preventDefault();
        onSelect(taxon);
      }}
      className="group block overflow-hidden rounded-[20px] border border-line bg-card motion-safe:transition motion-safe:duration-200 motion-safe:hover:-translate-y-0.5 hover:shadow-[0_12px_32px_rgba(90,74,59,0.14)]"
    >
      <div aria-hidden="true" style={{ aspectRatio: taxon.aspect }}>
        <PhotoPlaceholder kind={kind === "plants" ? "plant" : "animal"} className="h-full w-full" />
      </div>
      <div className="flex flex-col gap-1.5 px-4 pb-4 pt-3 sm:px-5 sm:pb-5 sm:pt-4">
        <span className="eyebrow text-accent">{rankLabel(kind, taxon.rank)}</span>
        <span className="line-clamp-2 break-words font-heading text-base font-semibold leading-snug text-primary group-hover:text-link sm:text-xl">
          {taxon.rank === "genus" ? <i className="font-body">{taxon.name}</i> : taxon.name}
        </span>
        {taxon.commonName && <span className="line-clamp-1 text-sm text-muted">{taxon.commonName}</span>}
        <span className="pt-1 text-[0.8125rem] leading-snug text-primary sm:text-sm">{describeCount(taxon, kind)}</span>
      </div>
    </Link>
  );
}
