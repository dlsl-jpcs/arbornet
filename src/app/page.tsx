import { Suspense, type ReactNode } from "react";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SectionBoundary } from "@/components/layout/SectionBoundary";
import { Hero } from "@/components/home/Hero";
import { SpeciesSplit } from "@/components/home/SpeciesSplit";
import { MapPreview } from "@/components/home/MapPreview";
import { PostsCarousel } from "@/components/home/PostsCarousel";
import { ContactSection } from "@/components/home/ContactSection";
import { ContactSkeleton, HeroSkeleton, PostsSkeleton, SplitSkeleton } from "@/components/home/Skeletons";
import { getContactInfo, getFeaturedSpecies, getHomeStats, getLatestPosts, getSpeciesAnalytics } from "@/data/home";

// Each section loads its own data so one slow or failing source can't block or break the rest.
async function HeroSection() {
  const [stats, featured] = await Promise.all([getHomeStats(), getFeaturedSpecies()]);
  return <Hero stats={stats} featured={featured} />;
}
async function SplitSection() {
  return <SpeciesSplit analytics={await getSpeciesAnalytics()} />;
}
async function PostsSection() {
  return <PostsCarousel posts={await getLatestPosts(6)} />;
}
async function ContactBlock() {
  return <ContactSection info={await getContactInfo()} />;
}

function Section({ name, fallback, children }: { name: string; fallback: ReactNode; children: ReactNode }) {
  return (
    <SectionBoundary name={name}>
      <Suspense fallback={fallback}>{children}</Suspense>
    </SectionBoundary>
  );
}

export default function HomePage() {
  return (
    <>
      <SiteHeader />
      <main id="main">
        <Section name="The introduction" fallback={<HeroSkeleton />}>
          <HeroSection />
        </Section>
        <Section name="Species" fallback={<SplitSkeleton />}>
          <SplitSection />
        </Section>
        <MapPreview />
        <Section name="Posts" fallback={<PostsSkeleton />}>
          <PostsSection />
        </Section>
      </main>
      <Section name="Contact details" fallback={<ContactSkeleton />}>
        <ContactBlock />
      </Section>
    </>
  );
}
