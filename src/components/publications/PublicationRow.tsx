import Link from "next/link";
import type { Publication } from "@/data/types";

/** One publication in the feed. The whole row is the link. */
export function PublicationRow({ publication: pub }: { publication: Publication }) {
  const titleId = `pub-${pub.slug}-title`;
  return (
    <article
      aria-labelledby={titleId}
      className="group relative overflow-hidden rounded-[20px] border border-line bg-card px-5 pb-6 pt-5 transition-shadow focus-within:shadow-[0_12px_32px_rgba(90,74,59,0.14)] hover:shadow-[0_12px_32px_rgba(90,74,59,0.14)] md:px-7"
    >
      <div className="flex flex-col gap-3">
        <p className="flex flex-wrap items-center gap-2.5">
          <span className="eyebrow rounded-full bg-action px-2.5 py-[5px] text-on-dark">{pub.type}</span>
          <span className="text-sm text-muted">{pub.year}</span>
        </p>
        <h2 id={titleId} className="font-heading text-h3 font-semibold leading-[1.25] text-primary group-hover:text-accent">
          <Link href={`/publications/${pub.slug}`} className="after:absolute after:inset-0">
            {pub.title}
          </Link>
        </h2>
        <p className="text-sm text-muted">{pub.authors.join(", ")}</p>
        <p className="line-clamp-3 leading-[1.6] text-muted">{pub.abstract.join(" ")}</p>
        <span aria-hidden="true" className="font-heading text-[0.9375rem] font-semibold text-link group-hover:underline">
          Read more →
        </span>
      </div>
    </article>
  );
}
