import type { Metadata } from "next";
import { PageHeader } from "@/components/admin/fields";
import { SchemaEditor } from "@/components/admin/SchemaEditor";

export const metadata: Metadata = { title: "Trait form" };

export default function AdminTraitsPage() {
  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader
        title="Trait form"
        description="The dropdowns people use in “search by description”, and the traits you record for each species. Renaming a dropdown or group is safe; renaming or removing an option updates the species that use it."
      />
      <SchemaEditor />
    </div>
  );
}
