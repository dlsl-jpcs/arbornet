import Link from "next/link";
import { Wordmark } from "@/components/brand/Wordmark";
import { Icon } from "@/components/ui/Icon";
import { NAV_LINKS } from "@/data/nav";
import type { ContactInfo } from "@/data/types";
import { ContactForm } from "./ContactForm";

export function ContactSection({ info }: { info: ContactInfo }) {
  return (
    <footer id="contact" className="on-dark bg-inverse text-on-dark">
      <div className="container-site flex flex-col gap-10 pb-8 pt-14 lg:gap-[72px] lg:pb-12 lg:pt-28">
        <div className="grid gap-10 lg:grid-cols-[560px_1fr] lg:gap-[120px]">
          <section aria-labelledby="contact-heading" className="flex flex-col gap-6 lg:gap-7">
            <h2 id="contact-heading" className="font-heading text-h2 font-bold leading-[1.15]">
              Contact us
            </h2>
            <p className="max-w-[520px]">
              Questions about the Arboretum, a species, or a visit? Send us a note and the team will get back to you.
            </p>
            <ContactForm />
          </section>

          <section aria-labelledby="visit-heading" className="relative flex flex-col gap-5 lg:gap-7 lg:pt-3">
            <svg
              viewBox="0 0 440 320"
              fill="none"
              aria-hidden="true"
              className="pointer-events-none absolute left-[120px] top-10 hidden w-[440px] max-w-none opacity-[0.12] lg:block"
            >
              <path d="M40 90C90 20 250 10 330 50C410 90 430 190 370 250C310 310 170 320 90 270C20 225 5 140 40 90Z" stroke="currentColor" strokeWidth="2" />
              <path d="M200 30C190 110 230 180 215 300" stroke="currentColor" strokeWidth="2" strokeDasharray="6 6" />
            </svg>
            <h2 id="visit-heading" className="font-heading text-h3 font-semibold">
              Visit or reach us
            </h2>
            <ul className="relative flex flex-col gap-4">
              <li className="flex gap-3.5">
                <Icon name="map-pin" size={22} className="mt-0.5 shrink-0" />
                <a href={info.directionsUrl} target="_blank" rel="noreferrer" className="underline-offset-4 hover:underline">
                  {info.address}
                  <span className="sr-only"> (opens directions in a new tab)</span>
                </a>
              </li>
              <li className="flex gap-3.5">
                <Icon name="mail" size={22} className="mt-0.5 shrink-0" />
                <a href={`mailto:${info.email}`} className="break-all underline-offset-4 hover:underline">
                  {info.email}
                </a>
              </li>
              <li className="flex gap-3.5">
                <Icon name="clock" size={22} className="mt-0.5 shrink-0" />
                <span>{info.hours}</span>
              </li>
            </ul>
            <div className="relative flex flex-col gap-3.5 pt-2">
              <p className="eyebrow text-on-dark-accent">Follow us</p>
              <ul className="flex gap-3">
                {info.socials.map((s) => (
                  <li key={s.label}>
                    <a
                      href={s.href}
                      aria-label={s.label}
                      className="grid size-12 place-items-center rounded-full border-[1.5px] border-on-dark/45 hover:bg-on-dark/10"
                    >
                      <Icon name={s.icon} size={22} />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        </div>

        <div className="h-px bg-on-dark/15" />

        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <Link href="/" aria-label="ArborNet home" className="w-fit">
            <Wordmark size="small" surface="dark" />
          </Link>
          <nav aria-label="Footer">
            <ul className="grid grid-cols-2 gap-x-6 gap-y-3.5 lg:flex lg:gap-8">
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
      </div>
    </footer>
  );
}
