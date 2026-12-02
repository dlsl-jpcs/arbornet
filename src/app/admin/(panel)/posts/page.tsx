import type { Metadata } from "next";
import { PageHeader } from "@/components/admin/fields";
import { PostsAdminList } from "@/components/admin/PostsAdminList";
import { Button } from "@/components/ui/Button";

export const metadata: Metadata = { title: "Posts" };

export default function AdminPostsPage() {
  return (
    <div className="mx-auto max-w-5xl">
      <PageHeader
        title="Posts"
        description="News and announcements. A post can be text only, or have a header image."
        actions={<Button href="/admin/posts/new">New post</Button>}
      />
      <PostsAdminList />
    </div>
  );
}
