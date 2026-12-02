import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PostCover } from "@/components/posts/PostCover";
import { PostsLayout } from "@/components/posts/PostsLayout";
import { getAllPosts, getPostBySlug } from "@/data/home";
import { formatPostDate } from "@/data/format";

export async function generateStaticParams() {
  const posts = await getAllPosts();
  return posts.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/posts/[slug]">): Promise<Metadata> {
  const post = await getPostBySlug((await params).slug);
  return { title: post ? `${post.title} — ArborNet` : "Post not found — ArborNet" };
}

export default async function PostPage({ params }: PageProps<"/posts/[slug]">) {
  const post = await getPostBySlug((await params).slug);
  if (!post) notFound();

  return (
    <PostsLayout>
      <article className="flex flex-col gap-6">
        <Link href="/posts" className="w-fit font-heading text-[0.9375rem] font-semibold text-link hover:underline">
          ← All posts
        </Link>
        {post.cover && (
          <PostCover
            cover={post.cover}
            sizes="(min-width: 1024px) 680px, 100vw"
            className="aspect-[16/9] w-full rounded-[20px]"
          />
        )}
        <header className="flex flex-col gap-3">
          <p className="flex flex-wrap items-center gap-2.5">
            <span className="eyebrow rounded-full bg-action px-2.5 py-[5px] text-on-dark">{post.tag}</span>
            <time dateTime={post.date} className="text-sm text-muted">
              {formatPostDate(post.date)}
            </time>
          </p>
          <h1 className="font-heading text-h2 font-bold leading-[1.15]">{post.title}</h1>
        </header>
        <div className="flex flex-col gap-4 text-lead leading-[1.7]">
          {post.body.map((para, i) => (
            <p key={i}>{para}</p>
          ))}
        </div>
      </article>
    </PostsLayout>
  );
}
