"use client";

import { useState, useTransition } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuthActions, useConvexAuth } from "@convex-dev/auth/react";
import { Button } from "@/components/ui/button";

const navItems = [
  { label: "Home", href: "/" },
  { label: "Classes", href: "/classes" },
  { label: "Calendar", href: "/calendar" },
  { label: "Group Training", href: "/group-training" },
  { label: "About", href: "/about" },
  { label: "Merch", href: "/merch" },
  { label: "Contact", href: "/contact" },
];

type HeaderProps = {
  siteSettings: {
    businessName: string;
    logo: string;
    logoAlt: string;
  };
};

export function Header({ siteSettings }: HeaderProps) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const pathname = usePathname();
  const { isAuthenticated } = useConvexAuth();
  const { signOut } = useAuthActions();
  const [isPending, startTransition] = useTransition();

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-charcoal/95 text-off-white shadow-[0_12px_40px_rgba(0,0,0,0.16)] backdrop-blur-xl">
      <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-5 px-4 py-3 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-4">
          <Link className="group flex min-h-11 items-center gap-3" href="/">
            {siteSettings.logo ? (
              <Image
                alt={siteSettings.logoAlt || siteSettings.businessName}
                className="h-10 w-auto max-w-44 object-contain sm:h-11 sm:max-w-52"
                height={44}
                priority
                src={siteSettings.logo}
                width={208}
              />
            ) : (
              <>
                <span aria-hidden="true" className="flex h-9 w-1.5 overflow-hidden rounded-full bg-medical-red">
                  <span className="mt-auto h-1/3 w-full bg-muted-gold" />
                </span>
                <span className="font-display text-base font-bold uppercase leading-none tracking-[0.12em] sm:text-lg">
                  {siteSettings.businessName || "NorCal MedTac"}
                </span>
              </>
            )}
          </Link>
          <div className="flex items-center gap-2 lg:hidden">
            <Button className="hidden sm:inline-flex" href="/classes" size="sm" variant="primary">
              View Upcoming Classes
            </Button>
            <button
              aria-controls="mobile-primary-nav"
              aria-expanded={isMenuOpen}
              aria-label={isMenuOpen ? "Close navigation menu" : "Open navigation menu"}
              className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-white/20 text-white/90 transition-colors hover:bg-white/10 hover:text-white"
              onClick={() => setIsMenuOpen((open) => !open)}
              type="button"
            >
              <span className="sr-only">Menu</span>
              <span className="flex flex-col gap-1.5">
                <span className="block h-0.5 w-5 rounded bg-current" />
                <span className="block h-0.5 w-5 rounded bg-current" />
                <span className="block h-0.5 w-5 rounded bg-current" />
              </span>
            </button>
          </div>
        </div>
        <nav aria-label="Primary navigation" className="hidden lg:block">
          <ul className="flex items-center gap-x-5 text-sm text-off-white/70">
            {navItems.map((item) => (
              <li key={item.href}>
                <Link
                  aria-current={pathname === item.href ? "page" : undefined}
                  className={`relative py-3 font-semibold transition-colors after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:origin-left after:bg-medical-red after:transition-transform ${
                    pathname === item.href
                      ? "text-off-white after:scale-x-100"
                      : "hover:text-off-white after:scale-x-0 hover:after:scale-x-100"
                  }`}
                  href={item.href}
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="hidden items-center gap-2 lg:flex">
          <Button
            className="px-3 text-off-white/70 hover:bg-white/[0.06] hover:text-off-white"
            href={isAuthenticated ? "/account" : "/account/sign-in"}
            variant="ghost"
          >
            {isAuthenticated ? "Account" : "Sign in"}
          </Button>
          {isAuthenticated ? (
            <Button
              className="px-3 text-off-white/70 hover:bg-white/[0.06] hover:text-off-white"
              disabled={isPending}
              variant="ghost"
              onClick={() =>
                startTransition(() => {
                  void signOut();
                })
              }
            >
              Sign out
            </Button>
          ) : null}
          <Button href="/classes" variant="primary">
            View Upcoming Classes
          </Button>
        </div>
        {isMenuOpen ? (
          <nav
            aria-label="Mobile primary navigation"
            className="absolute inset-x-0 top-full border-b border-white/10 bg-charcoal px-4 pb-5 shadow-2xl lg:hidden"
            id="mobile-primary-nav"
          >
            <ul className="space-y-1 border-t border-white/10 pt-3">
              {navItems.map((item) => (
                <li key={item.href}>
                  <Link
                    aria-current={pathname === item.href ? "page" : undefined}
                    className={`block rounded-md px-3 py-3 text-base font-semibold transition-colors ${
                      pathname === item.href
                        ? "bg-white/[0.08] text-off-white"
                        : "text-off-white/78 hover:bg-white/[0.06] hover:text-off-white"
                    }`}
                    href={item.href}
                    onClick={() => setIsMenuOpen(false)}
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  className="block rounded-md px-3 py-3 text-base font-semibold text-white/90 transition-colors hover:bg-white/10 hover:text-white"
                  href={isAuthenticated ? "/account" : "/account/sign-in"}
                  onClick={() => setIsMenuOpen(false)}
                >
                  {isAuthenticated ? "Account" : "Sign in"}
                </Link>
              </li>
              {isAuthenticated ? (
                <li>
                  <button
                    className="block w-full rounded-md px-3 py-3 text-left text-base font-semibold text-white/90 transition-colors hover:bg-white/10 hover:text-white"
                    disabled={isPending}
                    type="button"
                    onClick={() => {
                      setIsMenuOpen(false);
                      startTransition(() => {
                        void signOut();
                      });
                    }}
                  >
                    Sign out
                  </button>
                </li>
              ) : null}
              <li className="pt-2">
                <Link
                  className="flex min-h-11 items-center justify-center rounded-lg border border-medical-red bg-medical-red px-4 text-base font-semibold text-off-white shadow-[0_10px_30px_rgba(178,51,47,0.2)] transition-colors hover:border-[#c8403b] hover:bg-[#c8403b]"
                  href="/classes"
                  onClick={() => setIsMenuOpen(false)}
                >
                  View Upcoming Classes
                </Link>
              </li>
            </ul>
          </nav>
        ) : null}
      </div>
    </header>
  );
}
