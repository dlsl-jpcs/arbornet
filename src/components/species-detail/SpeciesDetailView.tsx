"use client";

import { useState } from "react";
import { PhotoPlaceholder } from "@/components/ui/PhotoPlaceholder";
import type { IucnStatus, Species, SpeciesDetail } from "@/data/types";
import { MorphologyList } from "./MorphologyList";

const STATUS_TONE: Record<IucnStatus, string> = {
  Extinct: "text-[#9a3b2a]",
  "Critically Endangered": "text-[#9a3b2a]",
  Endangered: "text-[#9a3b2a]",
  Vulnerable: "text-[#a65f1a]",
  "Near Threatened": "text-[#7a6a1a]",
  "Least Concern": "text-accent",
  "Data Deficient": "text-muted",
  "Not Evaluated": "text-muted",
};

export function SpeciesDetailView({ species, detail }: { species: Species; detail: SpeciesDetail }) {
  const [mode, setMode] = useState<"2d" | "3d">("2d");
  const [part, setPart] = useState<string | null>(null);
  const photoKind = species.kind === "plants" ? "plant" : "animal";
  const has3d = Boolean(detail.model);
  const shownSrc = part ? detail.gallery.find((g) => g.label === part)?.src : detail.photo;
  const { taxonomy: t } = species;

  return (
    <div className="flex flex-col gap-8 lg:gap-10">
      <header className="flex flex-col gap-3">
        <p className="eyebrow text-accent">{species.kind === "plants" ? "Plant" : "Animal"}</p>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
          <h1 className="font-heading text-h2 font-bold italic leading-[1.1]">{species.scientificName}</h1>
          <div role="group" aria-label="Photo or 3D model" className="flex rounded-full bg-subtle p-1">
            <button
              type="button"
              aria-pressed={mode === "2d"}
              onClick={() => setMode("2d")}
              className={`rounded-full px-4 py-1.5 font-heading text-[0.9375rem] font-bold ${
                mode === "2d" ? "bg-action text-on-dark" : "text-muted hover:text-primary"
              }`}
            >
              2D
            </button>
            <button
              type="button"
              aria-pressed={mode === "3d"}
              disabled={!has3d}
              title={has3d ? undefined : "3D model coming soon"}
              onClick={() => setMode("3d")}
              className={`rounded-full px-4 py-1.5 font-heading text-[0.9375rem] font-bold disabled:cursor-not-allowed disabled:opacity-60 ${
                mode === "3d" ? "bg-action text-on-dark" : "text-muted enabled:hover:text-primary"
              }`}
            >
              3D
            </button>
          </div>
          {!has3d && <span className="text-sm text-muted">3D model coming soon</span>}
        </div>
        <p className="text-lead">
          Common name: <span className="font-semibold">{species.commonName}</span>
          {detail.localName && ` (${detail.localName})`}
        </p>
        <p className="text-sm text-muted">
          {[t.top, t.class, t.order, t.family, t.genus].join(" › ")}
        </p>
      </header>

      <div className="grid gap-10 lg:grid-cols-[minmax(0,520px)_minmax(0,1fr)] lg:gap-14">
        <div className="flex flex-col gap-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[28px] border-[6px] border-[#7a6a4f] sm:flex-1">
              {mode === "2d" ? (
                shownSrc ? (
                  // eslint-disable-next-line @next/next/no-img-element -- admin preview uses blob: URLs
                  <img key={shownSrc} src={shownSrc} alt={`${species.commonName}${part ? `, ${part.toLowerCase()}` : ""}`} className="size-full object-cover" />
                ) : (
                  <PhotoPlaceholder
                    key={part ?? "whole"}
                    kind={photoKind}
                    label={part ? `${part} photo` : undefined}
                    className="h-full w-full"
                  />
                )
              ) : (
                <div className="grid h-full w-full place-items-center bg-subtle text-muted">3D viewer coming soon</div>
              )}
            </div>
            <ul aria-label="Close-up photos" className="flex gap-3 sm:flex-col">
              {detail.gallery.map((g) => {
                const active = part === g.label;
                return (
                  <li key={g.label} className="flex flex-col items-center gap-1">
                    <span className="eyebrow text-[0.6875rem]">{g.label}</span>
                    <button
                      type="button"
                      aria-pressed={active}
                      aria-label={`Show ${g.label.toLowerCase()} photo`}
                      onClick={() => {
                        setMode("2d");
                        setPart(active ? null : g.label);
                      }}
                      className={`size-16 overflow-hidden rounded-full border-[3px] ${
                        active ? "border-action" : "border-[#7a6a4f]"
                      }`}
                    >
                      {g.src ? (
                        // eslint-disable-next-line @next/next/no-img-element -- admin preview uses blob: URLs
                        <img src={g.src} alt="" className="size-full object-cover" />
                      ) : (
                        <PhotoPlaceholder kind={photoKind} hideContent className="h-full w-full" />
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>

          <dl className="flex flex-col gap-1.5 text-lead">
            <div className="flex flex-wrap gap-x-2">
              <dt className="font-heading font-bold">IUCN status:</dt>
              <dd className={`font-heading font-bold ${STATUS_TONE[detail.iucn]}`}>{detail.iucn}</dd>
            </div>
            <div className="flex flex-wrap gap-x-2">
              <dt className="font-heading font-bold">Endemicity:</dt>
              <dd>{detail.endemicity}</dd>
            </div>
          </dl>
        </div>

        <MorphologyList sections={detail.sections} />
      </div>
    </div>
  );
}
