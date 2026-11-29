import Link from "next/link";
import { Icon } from "@/components/ui/Icon";

/** Points people who can't name what they saw to the (future) search-by-description page. */
export function DescribeTeaser() {
  return (
    <div className="flex flex-col gap-1.5 rounded-2xl border border-line bg-subtle px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
      <p className="font-heading text-[0.9375rem] font-semibold text-primary">Know what it looks like but not its name?</p>
      <Link href="/species/describe" className="inline-flex min-h-11 items-center gap-1.5 font-heading text-[0.9375rem] font-semibold text-link hover:underline">
        Describe it
        <Icon name="arrow-right" size={18} />
      </Link>
    </div>
  );
}
