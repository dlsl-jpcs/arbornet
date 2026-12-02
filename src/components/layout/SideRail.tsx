import type { ReactNode } from "react";
import { Icon } from "@/components/ui/Icon";
import type { ContactInfo } from "@/data/types";

export const RAIL_CARD = "rounded-[20px] border border-line bg-card p-5";

/** Right-hand column shell: sticky full-height panel under the header on xl, stacked cards below. */
export function RailPanel({ children }: { children: ReactNode }) {
  return (
    <aside aria-label="More from ArborNet" className="px-[var(--gutter)] pb-16 xl:p-0">
      <div className="flex flex-col gap-5 xl:sticky xl:top-[73px] xl:h-[calc(100svh-73px)] xl:overflow-y-auto xl:border-l xl:border-line xl:px-5 xl:pb-8 xl:pt-6">
        {children}
      </div>
    </aside>
  );
}

export function ContactCard({ info }: { info: ContactInfo }) {
  return (
    <section aria-labelledby="rail-contact" className={`${RAIL_CARD} flex flex-col gap-3.5`}>
      <h2 id="rail-contact" className="eyebrow text-accent">
        Visit or reach us
      </h2>
      <p className="flex gap-3 text-sm leading-[1.5]">
        <Icon name="map-pin" size={18} className="mt-0.5 shrink-0" />
        <a href={info.directionsUrl} target="_blank" rel="noreferrer" className="underline-offset-4 hover:underline">
          {info.address}
          <span className="sr-only"> (opens directions in a new tab)</span>
        </a>
      </p>
      <p className="flex gap-3 text-sm leading-[1.5]">
        <Icon name="mail" size={18} className="mt-0.5 shrink-0" />
        <a href={`mailto:${info.email}`} className="break-all underline-offset-4 hover:underline">
          {info.email}
        </a>
      </p>
      <p className="flex gap-3 text-sm leading-[1.5]">
        <Icon name="clock" size={18} className="mt-0.5 shrink-0" />
        <span>{info.hours}</span>
      </p>
      <ul className="flex gap-2.5 pt-1">
        {info.socials.map((s) => (
          <li key={s.label}>
            <a
              href={s.href}
              aria-label={s.label}
              className="grid size-10 place-items-center rounded-full border border-line hover:bg-subtle"
            >
              <Icon name={s.icon} size={18} />
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
