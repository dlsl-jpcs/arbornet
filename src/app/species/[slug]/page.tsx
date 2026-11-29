import { StubPage } from "@/components/layout/StubPage";
import { getFeaturedSpecies } from "@/data/home";

export async function generateStaticParams() {
  const featured = await getFeaturedSpecies();
  return [...featured.plants, ...featured.animals].map((s) => ({ slug: s.slug }));
}

export default async function SpeciesDetailPage({ params }: PageProps<"/species/[slug]">) {
  const { slug } = await params;
  const featured = await getFeaturedSpecies();
  const species = [...featured.plants, ...featured.animals].find((s) => s.slug === slug);
  return (
    <StubPage title={species?.commonName ?? slug.replace(/-/g, " ")}>
      {species && <p className="italic text-muted">{species.scientificName}</p>}
    </StubPage>
  );
}
