import { Suspense, type ReactNode } from "react";
import { PostImageLoop } from "@/components/posts/PostImageLoop";
import { SectionBoundary } from "./SectionBoundary";
import { SiteFooter } from "./SiteFooter";
import { SiteHeader } from "./SiteHeader";

function RailSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading" className="flex flex-col gap-5 px-[var(--gutter)] xl:px-5 xl:pt-6">
      <div className="h-64 animate-pulse rounded-[20px] bg-subtle" />
      <div className="h-52 animate-pulse rounded-[20px] bg-subtle" />
    </div>
  );
}

/*
 * Three columns on xl screens: an image loop on the left edge, the page content centred on the
 * screen, and an info panel (`rail`) on the right edge. The side panels are 280px, sticky, and run
 * from just under the full-width header to the bottom of the screen.
 * Below xl only the centre shows, with the rail's cards stacked underneath.
 * Used by the posts and publications sections.
 */
export function SidePanelsLayout({ children, rail }: { children: ReactNode; rail: ReactNode }) {
  return (
    <>
      <SiteHeader alwaysShowBar />
      <main id="main" className="xl:grid xl:grid-cols-[280px_minmax(0,1fr)_280px] xl:pt-[73px]">
        <div aria-hidden="true" className="hidden xl:block">
          <div className="sticky top-[73px] h-[calc(100svh-73px)]">
            <PostImageLoop />
          </div>
        </div>
        <div className="min-w-0 px-[var(--gutter)] pb-16 pt-[88px] md:pt-[104px] lg:pt-[120px] xl:pt-12">
          <div className="mx-auto max-w-[680px]">{children}</div>
        </div>
        <SectionBoundary name="Site links and contact details">
          <Suspense fallback={<RailSkeleton />}>{rail}</Suspense>
        </SectionBoundary>
      </main>
      <SiteFooter />
    </>
  );
}
