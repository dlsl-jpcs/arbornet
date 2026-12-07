import type { MorphSection } from "@/data/types";

/** One morphology block: heading, bold trait labels, and the optional note. */
export function MorphSectionCard({ section: s, heading }: { section: MorphSection; heading?: string }) {
  return (
    <div className="flex h-full flex-col gap-3 rounded-[20px] border border-line bg-card p-5 md:p-6">
      <h3 className="flex items-center gap-3 font-heading text-h3 font-bold leading-tight">
        <span aria-hidden="true" className="size-2 shrink-0 rounded-full bg-action" />
        {heading ?? s.title}
      </h3>
      <dl className="flex flex-col gap-1.5">
        {s.traits.map((t) => (
          <div key={t.label} className="flex flex-wrap gap-x-2">
            <dt className="font-heading font-semibold">{t.label}:</dt>
            <dd className={t.value === "Not yet documented" ? "text-muted" : ""}>{t.value}</dd>
          </div>
        ))}
      </dl>
      {s.note && (
        <p className="leading-[1.6]">
          <span className="font-heading font-semibold">Additional note: </span>
          {s.note}
        </p>
      )}
    </div>
  );
}

/** The "Morphological Characteristics" list: one bulleted block per section, bold trait labels. */
export function MorphologyList({ sections }: { sections: MorphSection[] }) {
  return (
    <section aria-labelledby="morph-heading" className="flex flex-col gap-5">
      <h2 id="morph-heading" className="font-heading text-h2 font-bold leading-[1.15]">
        Morphological characteristics
      </h2>
      <ul className="grid gap-5 sm:grid-cols-2">
        {sections.map((s) => (
          <li key={s.title}>
            <MorphSectionCard section={s} />
          </li>
        ))}
      </ul>
    </section>
  );
}
