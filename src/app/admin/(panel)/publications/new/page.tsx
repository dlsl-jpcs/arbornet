import type { Metadata } from "next";
import { PageHeader } from "@/components/admin/fields";
import { PublicationEditor } from "@/components/admin/PublicationEditor";

export const metadata: Metadata = { title: "New publication" };

export default function NewPublicationPage() {
  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader title="New publication" />
      <PublicationEditor />
    </div>
  );
}
