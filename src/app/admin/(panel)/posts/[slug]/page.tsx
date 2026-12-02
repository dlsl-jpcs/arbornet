import type { Metadata } from "next";
import { Suspense } from "react";
import { LoadingState, PageHeader } from "@/components/admin/fields";
import { PostEditor } from "@/components/admin/PostEditor";

export const metadata: Metadata = { title: "Edit post" };

async function EditLoader({ params }: { params: PageProps<"/admin/posts/[slug]">["params"] }) {
  return <PostEditor slug={(await params).slug} />;
}

export default function EditPostPage({ params }: PageProps<"/admin/posts/[slug]">) {
  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader title="Edit post" />
      <Suspense fallback={<LoadingState label="Loading post" />}>
        <EditLoader params={params} />
      </Suspense>
    </div>
  );
}
