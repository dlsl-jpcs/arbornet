import type { Metadata } from "next";
import { PageHeader } from "@/components/admin/fields";
import { PublicationsAdminList } from "@/components/admin/PublicationsAdminList";
import { Button } from "@/components/ui/Button";

export const metadata: Metadata = { title: "Publications" };

export default function AdminPublicationsPage() {
  return (
    <div className="mx-auto max-w-5xl">
      <PageHeader
        title="Publications"
        description="Theses, field surveys and articles, with an optional downloadable PDF."
        actions={<Button href="/admin/publications/new">New publication</Button>}
      />
      <PublicationsAdminList />
    </div>
  );
}
