import type { Metadata } from "next";
import { PageHeader } from "@/components/admin/fields";
import { SpeciesEditor } from "@/components/admin/SpeciesEditor";

export const metadata: Metadata = { title: "Add species" };

export default function NewSpeciesPage() {
  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader title="Add species" description="Fill in what you know. Only the names and classification are required." />
      <SpeciesEditor />
    </div>
  );
}
