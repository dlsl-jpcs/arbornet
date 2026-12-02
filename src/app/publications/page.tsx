import type { Metadata } from "next";
import { PublicationsFeed } from "@/components/publications/PublicationsFeed";
import { PublicationsLayout } from "@/components/publications/PublicationsLayout";
import { getAllPublications } from "@/data/home";

export const metadata: Metadata = { title: "Publications — ArborNet" };

export default async function PublicationsPage() {
  const publications = await getAllPublications();
  return (
    <PublicationsLayout>
      <header className="mb-8 flex flex-col gap-3">
        <p className="eyebrow text-accent">Research</p>
        <h1 className="font-heading text-h2 font-bold leading-tight">Publications</h1>
      </header>
      <PublicationsFeed publications={publications} />
    </PublicationsLayout>
  );
}
