import Link from "next/link";
import { Wordmark } from "@/components/brand/Wordmark";
import { NAV_LINKS } from "@/data/nav";

/** Compact footer for inner pages. The home page uses ContactSection instead. */
export function SiteFooter() {
  return (
    <footer className="on-dark bg-inverse text-on-dark">
      <div className="container-site flex flex-col gap-6 py-10 md:flex-row md:items-center md:justify-between">
        <Wordmark size="small" surface="dark" />
        <nav aria-label="Footer">
          <ul className="grid grid-cols-2 gap-x-10 gap-y-3 md:flex md:gap-8">
            {NAV_LINKS.filter((l) => l.href !== "/").map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="font-heading text-[0.9375rem] font-semibold hover:underline">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <p className="text-sm">© 2026 De La Salle Lipa · ArborNet</p>
      </div>
    </footer>
  );
}
