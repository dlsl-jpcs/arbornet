import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { Button } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <>
      <SiteHeader alwaysShowBar />
      <main id="main" className="container-site flex min-h-[70dvh] flex-col items-start justify-center gap-5 pb-20 pt-32">
        <p className="eyebrow text-accent">404</p>
        <h1 className="font-heading text-h2 font-bold leading-tight">This trail doesn’t exist</h1>
        <p className="text-muted">The page you’re looking for isn’t in the Arboretum.</p>
        <Button href="/">Back to home</Button>
      </main>
      <SiteFooter />
    </>
  );
}
