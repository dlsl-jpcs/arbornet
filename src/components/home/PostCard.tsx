import Link from "next/link";
import { PostCover } from "@/components/posts/PostCover";
import { formatPostDate } from "@/data/format";
import type { Post } from "@/data/types";

export function PostCard({ post }: { post: Post }) {
  const titleId = `post-${post.slug}-title`;
  return (
    <Link
      href={`/posts/${post.slug}`}
      aria-labelledby={titleId}
      className="group flex h-full flex-col overflow-hidden rounded-[20px] border border-line bg-card transition-shadow hover:shadow-[0_12px_32px_rgba(90,74,59,0.14)]"
    >
      {post.cover && <PostCover cover={post.cover} sizes="368px" className="h-[208px] shrink-0" />}
      <div className="flex flex-1 flex-col gap-3 px-6 pb-6 pt-5">
        <p className="flex flex-wrap items-center gap-2.5">
          <span className="eyebrow rounded-full bg-action px-2.5 py-[5px] text-on-dark">{post.tag}</span>
          <time dateTime={post.date} className="text-sm text-muted">
            {formatPostDate(post.date)}
          </time>
        </p>
        <h3
          id={titleId}
          className="line-clamp-2 font-heading text-xl font-semibold leading-[1.3] text-primary group-hover:text-accent"
        >
          {post.title}
        </h3>
        <p className={`text-sm leading-[1.55] text-muted ${post.cover ? "line-clamp-2" : "line-clamp-6"}`}>{post.excerpt}</p>
      </div>
    </Link>
  );
}
