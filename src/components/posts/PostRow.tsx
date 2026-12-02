import Link from "next/link";
import { formatPostDate } from "@/data/format";
import type { Post } from "@/data/types";
import { PostCover } from "./PostCover";

/** One post in the feed: header image (if any) on top, text below. The whole row is the link. */
export function PostRow({ post }: { post: Post }) {
  const titleId = `row-${post.slug}-title`;
  return (
    <article
      aria-labelledby={titleId}
      className="group relative overflow-hidden rounded-[20px] border border-line bg-card transition-shadow focus-within:shadow-[0_12px_32px_rgba(90,74,59,0.14)] hover:shadow-[0_12px_32px_rgba(90,74,59,0.14)]"
    >
      {post.cover && (
        <PostCover cover={post.cover} sizes="(min-width: 1024px) 680px, 100vw" className="aspect-[16/9] w-full" />
      )}
      <div className="flex flex-col gap-3 px-5 pb-6 pt-5 md:px-7">
        <p className="flex flex-wrap items-center gap-2.5">
          <span className="eyebrow rounded-full bg-action px-2.5 py-[5px] text-on-dark">{post.tag}</span>
          <time dateTime={post.date} className="text-sm text-muted">
            {formatPostDate(post.date)}
          </time>
        </p>
        <h2 id={titleId} className="font-heading text-h3 font-semibold leading-[1.25] text-primary group-hover:text-accent">
          <Link href={`/posts/${post.slug}`} className="after:absolute after:inset-0">
            {post.title}
          </Link>
        </h2>
        <p className={`leading-[1.6] text-muted ${post.cover ? "line-clamp-2" : ""}`}>{post.excerpt}</p>
        <span aria-hidden="true" className="font-heading text-[0.9375rem] font-semibold text-link group-hover:underline">
          Read more →
        </span>
      </div>
    </article>
  );
}
