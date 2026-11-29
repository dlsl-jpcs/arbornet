import { StubPage } from "@/components/layout/StubPage";
import { getLatestPosts } from "@/data/home";

export async function generateStaticParams() {
  const posts = await getLatestPosts(100);
  return posts.map((p) => ({ slug: p.slug }));
}

export default async function PostPage({ params }: PageProps<"/posts/[slug]">) {
  const { slug } = await params;
  return <StubPage title={slug.replace(/-/g, " ")} />;
}
