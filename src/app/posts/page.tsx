import type { Metadata } from "next";
import { PostsFeed } from "@/components/posts/PostsFeed";
import { PostsLayout } from "@/components/posts/PostsLayout";
import { getAllPosts } from "@/data/home";

export const metadata: Metadata = { title: "Posts & announcements — ArborNet" };

export default async function PostsPage() {
  const posts = await getAllPosts();
  return (
    <PostsLayout>
      <header className="mb-8 flex flex-col gap-3">
        <p className="eyebrow text-accent">News</p>
        <h1 className="font-heading text-h2 font-bold leading-tight">Posts &amp; announcements</h1>
      </header>
      <PostsFeed posts={posts} />
    </PostsLayout>
  );
}
