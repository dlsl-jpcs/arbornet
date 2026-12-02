import Link from "next/link";
import { Icon } from "@/components/ui/Icon";
import { describeCount, rankLabel } from "@/data/taxonomy";
import type { Kind, Species, Taxon } from "@/data/types";
import { isPlainClick } from "./plainClick";

export type RowItem = { type: "taxon"; taxon: Taxon } | { type: "species"; species: Species };

type Props = {
  item: RowItem;
  kind: Kind;
  href: string;
  /** Called when a taxon row is plainly clicked; species rows just navigate. */
  onSelect?: (taxon: Taxon) => void;
  /** Replaces the right-hand family/count text (e.g. "3 of 4 traits match"). */
  note?: string;
};

/** The compact "Rows" presentation of a taxon or a species. */
export function ResultRow({ item, kind, href, onSelect, note }: Props) {
  const isTaxon = item.type === "taxon";
  const placeholderKind = isTaxon ? kind : item.species.kind;
  return (
    <Link
      href={href}
      onClick={(e) => {
        if (!isTaxon || !onSelect || !isPlainClick(e)) return;
        e.preventDefault();
        onSelect(item.taxon);
      }}
      className="group flex min-h-20 items-center gap-4 border-b border-line px-3 py-3 last:border-b-0 hover:bg-subtle/60 sm:min-h-24 sm:pr-5"
    >
      <div
        aria-hidden="true"
        className={`grid size-[72px] shrink-0 place-items-center rounded-xl ${placeholderKind === "plants" ? "bg-ph-plant" : "bg-ph-animal"}`}
      >
        <Icon name={placeholderKind === "plants" ? "leaf" : "paw"} size={28} className="text-primary opacity-45" />
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        {isTaxon ? (
          <>
            <span className="eyebrow text-accent">{rankLabel(kind, item.taxon.rank)}</span>
            <span className="truncate font-heading text-xl font-semibold leading-snug text-primary group-hover:text-link">
              {item.taxon.rank === "genus" ? <i className="font-body">{item.taxon.name}</i> : item.taxon.name}
            </span>
            {item.taxon.commonName && <span className="truncate text-sm text-muted">{item.taxon.commonName}</span>}
          </>
        ) : (
          <>
            <span className="truncate font-heading text-xl font-semibold leading-snug text-primary group-hover:text-link">
              {item.species.commonName}
            </span>
            <i className="truncate text-[0.9375rem] text-muted">{item.species.scientificName}</i>
          </>
        )}
      </div>
      <span className={`hidden shrink-0 text-sm sm:block ${note ? "font-heading font-semibold text-accent" : "text-muted"}`}>
        {note ?? (isTaxon ? describeCount(item.taxon, kind) : item.species.taxonomy.family)}
      </span>
      <Icon name="chevron-right" size={20} className="shrink-0 text-muted" />
    </Link>
  );
}
