import { Suspense } from "react";
import { StubPage } from "@/components/layout/StubPage";

async function Filters({ searchParams }: { searchParams: PageProps<"/species">["searchParams"] }) {
  const { q, kind } = await searchParams;
  const query = typeof q === "string" ? q : undefined;
  const filter = kind === "plants" || kind === "animals" ? kind : undefined;
  return (
    <p className="max-w-xl text-muted">
      {filter ? `Showing ${filter}. ` : ""}
      {query ? `Results for “${query}”. ` : ""}
      Search and filters arrive with the Species page.
    </p>
  );
}

export default function SpeciesPage({ searchParams }: PageProps<"/species">) {
  return (
    <StubPage title="Species">
      <Suspense fallback={<p className="text-muted">Loading…</p>}>
        <Filters searchParams={searchParams} />
      </Suspense>
    </StubPage>
  );
}
