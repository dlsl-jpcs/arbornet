import type { Metadata } from "next";
import { Suspense } from "react";
import { LoadingState, PageHeader } from "@/components/admin/fields";
import { SpeciesEditor } from "@/components/admin/SpeciesEditor";

export const metadata: Metadata = { title: "Edit species" };

async function EditLoader({ params }: { params: PageProps<"/admin/species/[slug]">["params"] }) {
  return <SpeciesEditor slug={(await params).slug} />;
}

export default function EditSpeciesPage({ params }: PageProps<"/admin/species/[slug]">) {
  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader title="Edit species" />
      <Suspense fallback={<LoadingState label="Loading species" />}>
        <EditLoader params={params} />
      </Suspense>
    </div>
  );
}
