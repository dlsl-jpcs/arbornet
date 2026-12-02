import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PublicationsLayout } from "@/components/publications/PublicationsLayout";
import { DownloadCard } from "@/components/publications/DownloadCard";
import { getAllPublications, getPublicationBySlug } from "@/data/home";

export async function generateStaticParams() {
  const publications = await getAllPublications();
  return publications.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/publications/[slug]">): Promise<Metadata> {
  const pub = await getPublicationBySlug((await params).slug);
  return { title: pub ? `${pub.title} — ArborNet` : "Publication not found — ArborNet" };
}

export default async function PublicationPage({ params }: PageProps<"/publications/[slug]">) {
  const pub = await getPublicationBySlug((await params).slug);
  if (!pub) notFound();

  return (
    <PublicationsLayout>
      <article className="flex flex-col gap-6">
        <Link href="/publications" className="w-fit font-heading text-[0.9375rem] font-semibold text-link hover:underline">
          ← All publications
        </Link>
        <header className="flex flex-col gap-3">
          <p className="flex flex-wrap items-center gap-2.5">
            <span className="eyebrow rounded-full bg-action px-2.5 py-[5px] text-on-dark">{pub.type}</span>
            <span className="text-sm text-muted">{pub.year}</span>
          </p>
          <h1 className="font-heading text-h2 font-bold leading-[1.15]">{pub.title}</h1>
          <p className="text-muted">{pub.authors.join(", ")}</p>
        </header>
        <div className="flex flex-col gap-4 text-lead leading-[1.7]">
          <h2 className="eyebrow text-accent">Abstract</h2>
          {pub.abstract.map((para, i) => (
            <p key={i}>{para}</p>
          ))}
        </div>
        <DownloadCard pdf={pub.pdf} title={pub.title} />
        {pub.url && (
          <p>
            <a href={pub.url} target="_blank" rel="noreferrer" className="font-heading font-semibold text-link hover:underline">
              Read it online
              <span className="sr-only"> (opens in a new tab)</span> →
            </a>
          </p>
        )}
      </article>
    </PublicationsLayout>
  );
}
