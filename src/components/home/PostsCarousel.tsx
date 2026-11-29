"use client";

import { useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import type { Post } from "@/data/types";
import { PostCard } from "./PostCard";

const ALIGN = "ps-[max(var(--gutter),calc((100%_-_1200px)/2))]";

export function PostsCarousel({ posts }: { posts: Post[] }) {
  const track = useRef<HTMLUListElement>(null);
  const [active, setActive] = useState(0);
  const ticking = useRef(false);

  function cardStep() {
    const first = track.current?.querySelector("li");
    return first ? first.getBoundingClientRect().width + 24 : 392;
  }

  function scroll(dir: 1 | -1) {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    track.current?.scrollBy({ left: dir * cardStep(), behavior: reduce ? "auto" : "smooth" });
  }

  function onScroll() {
    if (ticking.current) return;
    ticking.current = true;
    requestAnimationFrame(() => {
      ticking.current = false;
      const el = track.current;
      if (el) setActive(Math.min(posts.length - 1, Math.round(el.scrollLeft / cardStep())));
    });
  }

  return (
    <section aria-labelledby="posts-heading" className="bg-subtle py-14 lg:py-28">
      <div className="container-site flex items-end justify-between gap-6">
        <div className="flex flex-col gap-2.5 md:gap-3">
          <p className="eyebrow text-accent">News &amp; announcements</p>
          <h2 id="posts-heading" className="font-heading text-h2 font-bold leading-[1.15] tracking-[-0.005em]">
            Latest from the Arboretum
          </h2>
          <p>Announcements, events and field notes from the Arboretum team.</p>
        </div>
        {posts.length > 0 && (
          <div className="hidden shrink-0 gap-3 md:flex">
            {([-1, 1] as const).map((dir) => (
              <button
                key={dir}
                type="button"
                onClick={() => scroll(dir)}
                aria-label={dir < 0 ? "Previous posts" : "Next posts"}
                className="grid size-12 place-items-center rounded-full border-[1.5px] border-action text-accent hover:bg-action/10"
              >
                <Icon name={dir < 0 ? "chevron-left" : "chevron-right"} />
              </button>
            ))}
          </div>
        )}
      </div>

      {posts.length > 0 ? (
        <ul
          ref={track}
          aria-label="Latest posts"
          onScroll={onScroll}
          className={`no-scrollbar mt-7 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2 pe-[var(--gutter)] md:mt-12 md:gap-6 ${ALIGN} scroll-ps-[max(var(--gutter),calc((100%_-_1200px)/2))]`}
        >
          {posts.map((p) => (
            <li key={p.slug} className="w-[300px] shrink-0 snap-start md:w-[340px] lg:w-[368px]">
              <PostCard post={p} />
            </li>
          ))}
        </ul>
      ) : (
        <div className="container-site mt-8">
          <p className="rounded-[20px] border border-dashed border-primary/30 px-6 py-10 text-center">
            <span className="block font-heading text-xl font-semibold">No posts yet</span>
            <span className="text-sm">Announcements from the Arboretum team will appear here.</span>
          </p>
        </div>
      )}

      <div className="container-site mt-7 flex flex-col items-center gap-5 md:mt-12 md:flex-row md:justify-between">
        {posts.length > 1 && (
          <div aria-hidden="true" className="flex items-center gap-2">
            {posts.map((p, i) => (
              <span key={p.slug} className={`block h-2 rounded-full transition-all ${i === active ? "w-6 bg-action" : "w-2 bg-moss"}`} />
            ))}
          </div>
        )}
        <Button href="/posts" variant="secondary" className="w-full md:ml-auto md:w-auto">
          See more posts
        </Button>
      </div>
    </section>
  );
}
