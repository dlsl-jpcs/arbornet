"use client";

import { useState, useSyncExternalStore } from "react";
import { Button } from "@/components/ui/Button";
import type { Publication } from "@/data/types";

// One random number per page load. The server (and the hydrating render) use 0, so the markup
// matches; the browser then switches to the random value without a hydration mismatch.
let pick: number | null = null;
const noSubscription = () => () => {};
const clientPick = () => (pick ??= Math.random());

/** A "did you know" fact from a random publication, with a link to the publications section. */
export function PublicationFact({ publications }: { publications: Publication[] }) {
  const base = useSyncExternalStore(noSubscription, clientPick, () => 0);
  const [step, setStep] = useState(0);
  const count = publications.length;
  if (count === 0) return null;

  const pub = publications[(Math.floor(base * count) + step) % count];

  return (
    <section aria-labelledby="rail-fact" className="flex flex-col gap-3.5 rounded-[20px] border border-line bg-card p-5">
      <h2 id="rail-fact" className="eyebrow text-accent">
        From our research
      </h2>
      <p className="font-heading text-lg font-semibold leading-[1.35] text-primary">{pub.fact}</p>
      <p className="text-sm leading-[1.5] text-muted">
        <span className="italic">{pub.title}</span> · {pub.type}, {pub.year}
      </p>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 pt-1">
        <Button href="/publications" variant="secondary" arrow={false} className="whitespace-nowrap px-5 py-2.5 text-[0.9375rem]">
          View publications
        </Button>
        {count > 1 && (
          <button
            type="button"
            onClick={() => setStep((s) => s + 1 + Math.floor(Math.random() * (count - 1)))}
            className="font-heading text-[0.9375rem] font-semibold text-link underline-offset-4 hover:underline"
          >
            Another fact
          </button>
        )}
      </div>
    </section>
  );
}
