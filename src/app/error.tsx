"use client";

import { Button } from "@/components/ui/Button";

export default function Error({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main id="main" className="container-site flex min-h-[70dvh] flex-col items-start justify-center gap-5 py-24">
      <p className="eyebrow text-accent">Something went wrong</p>
      <h1 className="font-heading text-h2 font-bold leading-tight">This page couldn’t load</h1>
      <p className="text-muted">Please try again in a moment.</p>
      <Button onClick={() => reset()}>Try again</Button>
    </main>
  );
}
