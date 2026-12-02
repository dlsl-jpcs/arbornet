import type { Metadata } from "next";
import { PageHeader } from "@/components/admin/fields";
import { PostEditor } from "@/components/admin/PostEditor";

export const metadata: Metadata = { title: "New post" };

export default function NewPostPage() {
  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader title="New post" />
      <PostEditor />
    </div>
  );
}
