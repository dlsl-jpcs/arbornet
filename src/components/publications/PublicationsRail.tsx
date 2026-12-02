import Link from "next/link";
import { ContactCard, RAIL_CARD, RailPanel } from "@/components/layout/SideRail";
import { Button } from "@/components/ui/Button";
import { formatPostDate } from "@/data/format";
import { getContactInfo, getLatestPosts } from "@/data/home";

/** Publications section's right column: the latest announcement and contact details. */
export async function PublicationsRail() {
  const [info, [latest]] = await Promise.all([getContactInfo(), getLatestPosts(1)]);
  return (
    <RailPanel>
      {latest && (
        <section aria-labelledby="rail-latest" className={`${RAIL_CARD} flex flex-col gap-3.5`}>
          <h2 id="rail-latest" className="eyebrow text-accent">
            Latest from the Arboretum
          </h2>
          <p className="text-sm text-muted">
            {latest.tag} · <time dateTime={latest.date}>{formatPostDate(latest.date)}</time>
          </p>
          <p className="font-heading text-lg font-semibold leading-[1.35] text-primary">
            <Link href={`/posts/${latest.slug}`} className="hover:text-accent hover:underline">
              {latest.title}
            </Link>
          </p>
          <div className="pt-1">
            <Button href="/posts" variant="secondary" arrow={false} className="whitespace-nowrap px-5 py-2.5 text-[0.9375rem]">
              View all posts
            </Button>
          </div>
        </section>
      )}
      <ContactCard info={info} />
    </RailPanel>
  );
}
