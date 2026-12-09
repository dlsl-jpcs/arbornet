"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { signOut } from "@/app/admin/login/actions";
import { Wordmark } from "@/components/brand/Wordmark";
import { useBackToClose } from "@/components/layout/useBackToClose";
import { Icon } from "@/components/ui/Icon";
import { resetDemo } from "@/lib/admin/api";
import { ConfirmDialog } from "./ConfirmDialog";
import { useToast } from "./Toaster";

const LINKS = [
  { href: "/admin/species", label: "Species" },
  { href: "/admin/traits", label: "Trait form" },
  { href: "/admin/posts", label: "Posts" },
  { href: "/admin/publications", label: "Publications" },
];

/** The admin menu links, with the current section highlighted when `pathname` is known. */
function NavLinksView({ pathname, onNavigate }: { pathname: string; onNavigate?: () => void }) {
  return (
    <nav aria-label="Admin" className="flex flex-col gap-1">
      {LINKS.map((l) => {
        const active = pathname === l.href || pathname.startsWith(`${l.href}/`);
        return (
          <Link
            key={l.href}
            href={l.href}
            onClick={onNavigate}
            aria-current={active ? "page" : undefined}
            className={`flex min-h-11 items-center rounded-xl px-4 font-heading font-semibold ${
              active ? "bg-action text-on-dark" : "text-primary hover:bg-subtle"
            }`}
          >
            {l.label}
          </Link>
        );
      })}
    </nav>
  );
}

function CurrentNavLinks({ onNavigate }: { onNavigate?: () => void }) {
  return <NavLinksView pathname={usePathname()} onNavigate={onNavigate} />;
}

/**
 * Reading the pathname is dynamic on routes with a runtime slug, so it streams in inside Suspense;
 * until then the links render without a highlight.
 */
function NavLinks({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <Suspense fallback={<NavLinksView pathname="" onNavigate={onNavigate} />}>
      <CurrentNavLinks onNavigate={onNavigate} />
    </Suspense>
  );
}

function SidebarFooter({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <div className="flex flex-col gap-1 border-t border-line pt-4">
      <a
        href="/"
        target="_blank"
        rel="noreferrer"
        className="flex min-h-11 items-center justify-between rounded-xl px-4 font-heading font-semibold text-primary hover:bg-subtle"
      >
        <span>
          View site<span className="sr-only"> (opens in a new tab)</span>
        </span>
        <Icon name="external" size={16} />
      </a>
      <form action={signOut} onSubmit={onNavigate}>
        <button
          type="submit"
          className="flex min-h-11 w-full items-center rounded-xl px-4 text-left font-heading font-semibold text-primary hover:bg-subtle"
        >
          Sign out
        </button>
      </form>
    </div>
  );
}

export function AdminShell({ children }: { children: ReactNode }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [resetting, setResetting] = useState(false);
  const closeMenu = useCallback(() => setMenuOpen(false), []);
  const requestClose = useBackToClose(menuOpen, closeMenu, "admin-menu");
  const sheet = useRef<HTMLDialogElement>(null);
  const toast = useToast();

  useEffect(() => {
    const d = sheet.current;
    if (!d) return;
    if (menuOpen && !d.open) d.showModal();
    if (!menuOpen && d.open) d.close();
  }, [menuOpen]);

  async function reset() {
    setResetting(true);
    const result = await resetDemo();
    setResetting(false);
    setConfirmReset(false);
    if (result.ok) toast("Demo data reset to the starting set.");
    else toast(result.error, "error");
  }

  return (
    <div className="min-h-dvh bg-page lg:grid lg:grid-cols-[256px_minmax(0,1fr)]">
      <aside className="sticky top-0 hidden h-dvh flex-col justify-between gap-6 border-r border-line bg-card px-4 py-6 lg:flex">
        <div className="flex flex-col gap-8">
          <div className="flex flex-col gap-1 px-2">
            <Wordmark size="small" />
            <p className="eyebrow text-accent">Admin</p>
          </div>
          <NavLinks />
        </div>
        <SidebarFooter />
      </aside>

      <div className="flex min-w-0 flex-col">
        <div className="sticky top-0 z-30 flex items-center justify-between border-b border-line bg-page/95 px-4 py-2 backdrop-blur lg:hidden">
          <div className="flex items-center gap-3">
            <Wordmark size="small" />
            <span className="eyebrow text-accent">Admin</span>
          </div>
          <button
            type="button"
            aria-label="Open admin menu"
            aria-haspopup="dialog"
            onClick={() => setMenuOpen(true)}
            className="grid size-11 place-items-center rounded-full border border-line bg-card text-primary"
          >
            <Icon name="menu" size={22} />
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-b border-line bg-subtle px-4 py-2 text-sm md:px-8">
          <p className="text-muted">
            <span className="font-heading font-semibold text-primary">Demo mode.</span> Changes are saved in this browser only and don&rsquo;t appear on the public site yet.
          </p>
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="min-h-9 font-heading font-semibold text-link underline-offset-4 hover:underline"
          >
            Reset demo data
          </button>
        </div>

        <main id="main" className="min-w-0 px-4 py-8 md:px-8 lg:py-10">
          {children}
        </main>
      </div>

      <dialog
        ref={sheet}
        aria-label="Admin menu"
        onCancel={(e) => {
          e.preventDefault();
          requestClose();
        }}
        className="m-0 h-dvh max-h-none w-[min(86vw,320px)] border-r border-line bg-card p-0 backdrop:bg-primary/40"
      >
        <div className="flex h-full flex-col justify-between gap-6 px-4 py-4">
          <div className="flex flex-col gap-6">
            <div className="flex items-center justify-between">
              <Wordmark size="small" />
              <button
                type="button"
                onClick={requestClose}
                aria-label="Close admin menu"
                className="grid size-11 place-items-center rounded-full border border-line bg-page text-primary"
              >
                <Icon name="close" size={22} />
              </button>
            </div>
            <NavLinks onNavigate={closeMenu} />
          </div>
          <SidebarFooter onNavigate={closeMenu} />
        </div>
      </dialog>

      <ConfirmDialog
        open={confirmReset}
        title="Reset demo data?"
        confirmLabel="Reset"
        destructive
        busy={resetting}
        onConfirm={reset}
        onCancel={() => setConfirmReset(false)}
      >
        This throws away every species, post, publication, photo and form change you made in this browser and restores the starting data.
      </ConfirmDialog>
    </div>
  );
}
