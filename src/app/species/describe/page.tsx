import type { Metadata } from "next";
import { Suspense } from "react";
import { ContactSection } from "@/components/home/ContactSection";
import { ContactSkeleton } from "@/components/home/Skeletons";
import { DescribeSearch } from "@/components/describe/DescribeSearch";
import { SectionBoundary } from "@/components/layout/SectionBoundary";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { getTraitSchema, getTraitTable } from "@/data/describe-data";
import { parseDescribeState } from "@/data/describe-query";
import { getContactInfo } from "@/data/home";
import { getAllSpecies } from "@/data/species";

export const metadata: Metadata = { title: "Search by description — ArborNet" };

async function DescribeLoader({ searchParams }: { searchParams: PageProps<"/species/describe">["searchParams"] }) {
  const [params, species, schema, traits] = await Promise.all([searchParams, getAllSpecies(), getTraitSchema(), getTraitTable()]);
  return <DescribeSearch species={species} schema={schema} traits={traits} initial={parseDescribeState(params, schema)} />;
}

async function ContactBlock() {
  return <ContactSection info={await getContactInfo()} />;
}

export default function DescribePage({ searchParams }: PageProps<"/species/describe">) {
  return (
    <>
      <SiteHeader alwaysShowBar />
      <main id="main">
        <SectionBoundary name="Search by description">
          <Suspense fallback={<div aria-busy="true" aria-label="Loading" className="min-h-[70dvh] pt-[88px] md:pt-[104px] lg:pt-[120px]" />}>
            <DescribeLoader searchParams={searchParams} />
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
