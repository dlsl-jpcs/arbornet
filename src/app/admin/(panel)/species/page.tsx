import type { Metadata } from "next";
import { PageHeader } from "@/components/admin/fields";
import { SpeciesAdminList } from "@/components/admin/SpeciesAdminList";
import { Button } from "@/components/ui/Button";

export const metadata: Metadata = { title: "Species" };

export default function AdminSpeciesPage() {
  return (
    <div className="mx-auto max-w-5xl">
      <PageHeader
        title="Species"
        description="Every plant and animal on the site. Add new species, fix details, or remove entries."
        actions={<Button href="/admin/species/new">Add species</Button>}
      />
      <SpeciesAdminList />
    </div>
  );
}
