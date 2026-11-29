"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { Icon } from "@/components/ui/Icon";
import { Wordmark } from "@/components/brand/Wordmark";
import { MenuPanel } from "./MenuPanel";
import { useBackToClose } from "./useBackToClose";

/**
 * Burger fixed top-right at all times. Once #hero leaves the viewport (or on
 * pages without a hero), a slim bar fades in with the small wordmark and a
 * search shortcut to the Species page.
 */
export function SiteHeader({ alwaysShowBar = false }: { alwaysShowBar?: boolean }) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(alwaysShowBar);
  const burgerRef = useRef<HTMLButtonElement>(null);
  const close = useCallback(() => setOpen(false), []);
  const requestClose = useBackToClose(open, close, "menu");

  useEffect(() => {
    if (alwaysShowBar) return;
    const hero = document.getElementById("hero");
    if (!hero) return; // pages without a hero pass alwaysShowBar
    const io = new IntersectionObserver(([entry]) => setScrolled(!entry.isIntersecting), {
      rootMargin: "-72px 0px 0px 0px",
    });
    io.observe(hero);
    return () => io.disconnect();
  }, [alwaysShowBar]);

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-40 border-b transition-[opacity,transform] duration-300 ${
          scrolled
            ? "translate-y-0 border-line bg-page/95 opacity-100 backdrop-blur"
            : "pointer-events-none -translate-y-2 border-transparent opacity-0"
        }`}
      >
        <div className="container-site flex h-14 items-center justify-between md:h-[72px]">
          <Link href="/" aria-label="ArborNet home" tabIndex={scrolled ? 0 : -1} className="rounded">
            <Wordmark size="small" />
          </Link>
          <Link
            href="/species"
            aria-label="Search species"
            tabIndex={scrolled ? 0 : -1}
            className="mr-14 grid size-11 place-items-center rounded-full text-primary md:mr-16"
          >
            <Icon name="search" size={22} />
          </Link>
        </div>
      </header>
      <button
        ref={burgerRef}
        type="button"
        aria-label="Open menu"
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => setOpen(true)}
        className={`fixed right-[var(--gutter)] top-1.5 z-40 grid size-11 place-items-center rounded-full text-primary transition-colors md:top-3.5 md:size-12 ${
          scrolled ? "" : "border border-line bg-card"
        }`}
      >
        <Icon name="menu" size={22} />
      </button>
      <MenuPanel open={open} onClose={requestClose} onNavigate={close} returnFocusRef={burgerRef} />
    </>
  );
}
