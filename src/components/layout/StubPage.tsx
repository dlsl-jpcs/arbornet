import type { ReactNode } from "react";
import { SiteHeader } from "./SiteHeader";
import { SiteFooter } from "./SiteFooter";
import { Button } from "@/components/ui/Button";

/** Temporary page shell for routes that are planned but not built yet. */
export function StubPage({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <>
      <SiteHeader alwaysShowBar />
      <main id="main" className="container-site flex min-h-[70dvh] flex-col items-start justify-center gap-5 pb-20 pt-32">
        <p className="eyebrow text-accent">Coming soon</p>
        <h1 className="font-heading text-h2 font-bold leading-tight">{title}</h1>
        {children}
        <Button href="/" variant="secondary">
          Back to home
        </Button>
      </main>
      <SiteFooter />
    </>
  );
}
