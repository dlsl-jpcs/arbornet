import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SpeciesDetailView } from "@/components/species-detail/SpeciesDetailView";
import { getAllSpecies } from "@/data/species";
import { getSpeciesDetail } from "@/data/species-detail";

export async function generateStaticParams() {
  const species = await getAllSpecies();
  return species.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: PageProps<"/species/[slug]">): Promise<Metadata> {
  const found = await getSpeciesDetail((await params).slug);
  return { title: found ? `${found.species.commonName} — ArborNet` : "Species not found — ArborNet" };
}

export default async function SpeciesDetailPage({ params }: PageProps<"/species/[slug]">) {
  const found = await getSpeciesDetail((await params).slug);
  if (!found) notFound();

  return (
    <>
      <SiteHeader alwaysShowBar />
      <main id="main" className="container-site pb-16 pt-[88px] md:pt-[104px] lg:pt-[120px]">
        <Link
          href="/species"
          className="mb-6 inline-block font-heading text-[0.9375rem] font-semibold text-link hover:underline"
        >
          ← All species
        </Link>
        <SpeciesDetailView species={found.species} detail={found.detail} />
      </main>
      <SiteFooter />
    </>
  );
}
