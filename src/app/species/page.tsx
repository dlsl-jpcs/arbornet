import type { Metadata } from "next";
import { Suspense } from "react";
import { ContactSection } from "@/components/home/ContactSection";
import { ContactSkeleton } from "@/components/home/Skeletons";
import { SectionBoundary } from "@/components/layout/SectionBoundary";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { ResultsSkeleton } from "@/components/species/ResultsSkeleton";
import { SpeciesBrowser } from "@/components/species/SpeciesBrowser";
import { getContactInfo } from "@/data/home";
import { parseBrowseState } from "@/data/species-query";
import { getAllSpecies, getTaxonCommonNames } from "@/data/species";

export const metadata: Metadata = { title: "Species — ArborNet" };

async function BrowserLoader({ searchParams }: { searchParams: PageProps<"/species">["searchParams"] }) {
  const [params, species, commonNames] = await Promise.all([searchParams, getAllSpecies(), getTaxonCommonNames()]);
  return <SpeciesBrowser species={species} commonNames={commonNames} initial={parseBrowseState(params, species)} />;
}

async function ContactBlock() {
  return <ContactSection info={await getContactInfo()} />;
}

export default function SpeciesPage({ searchParams }: PageProps<"/species">) {
  return (
    <>
      <SiteHeader alwaysShowBar />
      <main id="main">
        <SectionBoundary name="Species">
          <Suspense
            fallback={
              <div className="pt-[88px] md:pt-[104px] lg:pt-[120px]">
                <ResultsSkeleton />
              </div>
            }
          >
            <BrowserLoader searchParams={searchParams} />
          </Suspense>
        </SectionBoundary>
      </main>
      <SectionBoundary name="Contact details">
        <Suspense fallback={<ContactSkeleton />}>
          <ContactBlock />
        </Suspense>
      </SectionBoundary>
    </>
  );
}
