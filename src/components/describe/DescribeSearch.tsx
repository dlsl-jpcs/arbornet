"use client";

import { useMemo, useState } from "react";
import { Button } from "@/components/ui/Button";
import { SegmentedSwitch } from "@/components/ui/SegmentedSwitch";
import { buildDescribeSearch, matchSpecies, type DescribeState } from "@/data/describe-query";
import type { Species, SpeciesTraits, TraitSchema } from "@/data/types";
import { Masonry } from "@/components/species/Masonry";
import { ResultRow } from "@/components/species/ResultRow";
import { SpeciesCard } from "@/components/species/SpeciesCard";
import { ViewToggle } from "@/components/species/ViewToggle";
import { TraitForm } from "./TraitForm";

type Props = {
  species: Species[];
  schema: TraitSchema;
  traits: Record<string, SpeciesTraits>;
  initial: DescribeState;
};

const BASE = "/species/describe";
const KIND_OPTIONS = [
  { value: "plants", label: "Plants", icon: "leaf" },
  { value: "animals", label: "Animals", icon: "paw" },
] as const;

export function DescribeSearch({ species, schema, traits, initial }: Props) {
  const [state, setState] = useState<DescribeState>(initial);
  const { kind, values, view } = state;
  const groups = schema[kind];
  const chosenCount = Object.keys(values).length;

  // Keep the URL in step so refresh and sharing keep the choices; replace, so Back leaves the page.
  function commit(next: DescribeState) {
    setState(next);
    window.history.replaceState(window.history.state, "", BASE + buildDescribeSearch(next));
  }

  function setValue(key: string, value: string) {
    const next = { ...values };
    if (value) next[key] = value;
    else delete next[key];
    // Saying a group is absent (Flowers: No) discards the details chosen under it.
    if (value === "no") for (const k of Object.keys(next)) if (k.startsWith(`${key}.`)) delete next[k];
    commit({ ...state, values: next });
  }

  const kindSpecies = useMemo(() => species.filter((s) => s.kind === kind), [species, kind]);
  const matches = useMemo(() => matchSpecies(kindSpecies, traits, values), [kindSpecies, traits, values]);
  const noun = kind === "plants" ? "plant" : "animal";

  function results() {
    if (chosenCount === 0) {
      return <p className="text-muted">Choose at least one trait above and matching {kind} will show up here.</p>;
    }
    if (matches.length === 0) {
      return (
        <div className="flex flex-col items-start gap-4 py-2">
          <p className="font-heading text-h3 font-semibold">No {noun} species match yet</p>
          <p className="max-w-xl text-muted">
            Try fewer traits, since partial matches are ranked too. Some species also don&rsquo;t have their traits recorded yet.
          </p>
          <Button variant="secondary" arrow={false} onClick={() => commit({ ...state, values: {} })}>
            Clear all traits
          </Button>
        </div>
      );
    }
    const noteFor = (m: (typeof matches)[number]) => `${m.matched} of ${m.total} ${m.total === 1 ? "trait matches" : "traits match"}`;
    return view === "rows" ? (
      <ul aria-label="Matching species" className="overflow-hidden rounded-[20px] border border-line bg-card">
        {matches.map((m) => (
          <li key={m.species.slug}>
            <ResultRow item={{ type: "species", species: m.species }} kind={kind} href={`/species/${m.species.slug}`} note={noteFor(m)} />
          </li>
        ))}
      </ul>
    ) : (
      <Masonry
        label="Matching species"
        items={matches.map((m) => ({
          key: m.species.slug,
          node: <SpeciesCard species={m.species} href={`/species/${m.species.slug}`} note={noteFor(m)} />,
        }))}
      />
    );
  }

  return (
    <div className="container-site flex flex-col gap-12 pb-24 pt-[88px] md:pt-[104px] lg:gap-16 lg:pt-[120px]">
      <div className="mx-auto flex w-full max-w-[860px] flex-col gap-8">
        <header className="flex flex-col items-center gap-3 text-center">
          <p className="eyebrow text-accent">Search by description</p>
          <h1 className="flex flex-col font-heading leading-tight">
            <span className="text-h3 font-normal">What is this</span>
            <span className="text-h2 font-extrabold">{kind === "plants" ? "Plant" : "Animal"} species?</span>
          </h1>
          <p className="text-muted">Pick the traits you can see and we&rsquo;ll find matching species.</p>
          <SegmentedSwitch
            label="Describe a plant or an animal"
            options={KIND_OPTIONS}
            value={kind}
            onChange={(next) => commit({ ...state, kind: next, values: {} })}
          />
        </header>

        <TraitForm groups={groups} values={values} onChange={setValue} />

        {chosenCount > 0 && (
          <Button variant="secondary" arrow={false} className="self-start" onClick={() => commit({ ...state, values: {} })}>
            Clear all traits
          </Button>
        )}
      </div>

      <section aria-labelledby="matches-heading" className="flex flex-col gap-6 border-t border-line pt-10">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-col gap-1">
            <h2 id="matches-heading" className="font-heading text-h3 font-semibold text-primary">
              Best matches
            </h2>
            {chosenCount > 0 && matches.length > 0 && (
              <p role="status" className="font-heading text-[0.9375rem] font-semibold text-muted">
                {matches.length} species, closest first
              </p>
            )}
          </div>
          <ViewToggle value={view} onChange={(next) => commit({ ...state, view: next })} />
        </div>
        {results()}
      </section>
    </div>
  );
}
