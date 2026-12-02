"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import type { Publication } from "@/data/types";

/** A "did you know" fact from a random publication, with a link to the publications section. */
export function PublicationFact({ publications }: { publications: Publication[] }) {
  // First render is index 0 so server and client markup match; the random pick happens after mount.
  const [index, setIndex] = useState(0);
  useEffect(() => {
    setIndex(Math.floor(Math.random() * publications.length));
  }, [publications.length]);

  const pub = publications[index];
  if (!pub) return null;

  function another() {
    if (publications.length < 2) return;
    setIndex((i) => (i + 1 + Math.floor(Math.random() * (publications.length - 1))) % publications.length);
  }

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
        {publications.length > 1 && (
          <button
            type="button"
            onClick={another}
            className="font-heading text-[0.9375rem] font-semibold text-link underline-offset-4 hover:underline"
          >
            Another fact
          </button>
        )}
      </div>
    </section>
  );
}
