import type { Metadata } from "next";
import { Suspense } from "react";
import { ContactSection } from "@/components/home/ContactSection";
import { ContactSkeleton } from "@/components/home/Skeletons";
import { SectionBoundary } from "@/components/layout/SectionBoundary";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { ArboretumMap } from "@/components/map/ArboretumMap";
import { MapSkeleton } from "@/components/map/MapSkeleton";
import { getContactInfo } from "@/data/home";
import { getMapQuadrants } from "@/data/map";

export const metadata: Metadata = { title: "Map — ArborNet" };

async function MapLoader() {
  return <ArboretumMap quadrants={await getMapQuadrants()} />;
}

async function ContactBlock() {
  return <ContactSection info={await getContactInfo()} />;
}

export default function MapPage() {
  return (
    <>
      <SiteHeader alwaysShowBar />
      <main id="main">
        <div className="container-site flex flex-col gap-3 pb-8 pt-[88px] md:pt-[104px] lg:pt-[120px]">
          <p className="eyebrow text-accent">Interactive map</p>
          <h1 className="font-heading text-h2 font-bold leading-tight">Arboretum map</h1>
          <p className="max-w-xl text-muted">Hover over or tap a quadrant to see the species recorded there.</p>
        </div>
        <div className="container-site pb-16">
          <SectionBoundary name="Map">
            <Suspense fallback={<MapSkeleton />}>
              <MapLoader />
            </Suspense>
          </SectionBoundary>
        </div>
      </main>
      <SectionBoundary name="Contact details">
        <Suspense fallback={<ContactSkeleton />}>
          <ContactBlock />
        </Suspense>
      </SectionBoundary>
    </>
  );
}
