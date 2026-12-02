import type { Metadata } from "next";
import { Suspense } from "react";
import { LoadingState, PageHeader } from "@/components/admin/fields";
import { PublicationEditor } from "@/components/admin/PublicationEditor";

export const metadata: Metadata = { title: "Edit publication" };

async function EditLoader({ params }: { params: PageProps<"/admin/publications/[slug]">["params"] }) {
  return <PublicationEditor slug={(await params).slug} />;
}

export default function EditPublicationPage({ params }: PageProps<"/admin/publications/[slug]">) {
  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader title="Edit publication" />
      <Suspense fallback={<LoadingState label="Loading publication" />}>
        <EditLoader params={params} />
      </Suspense>
    </div>
  );
}
