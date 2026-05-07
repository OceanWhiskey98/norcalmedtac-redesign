"use client";

import { useState, useTransition } from "react";
import Image from "next/image";
import Link from "next/link";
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
  const { isAuthenticated } = useConvexAuth();
  const { signOut } = useAuthActions();
  const [isPending, startTransition] = useTransition();

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-charcoal text-white">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-4 px-4 py-4 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
        <div className="flex items-center justify-between gap-4">
          <Link className="flex min-h-10 items-center gap-3 font-semibold tracking-[0.02em]" href="/">
            {siteSettings.logo ? (
              <Image
                alt={siteSettings.logoAlt || siteSettings.businessName}
                className="h-9 w-auto max-w-40 object-contain"
                height={36}
                src={siteSettings.logo}
                width={160}
              />
            ) : (
              siteSettings.businessName || "NorCal MedTac"
            )}
          </Link>
          <div className="flex items-center gap-2 md:hidden">
            <Button href="/classes" size="sm" variant="primary">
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
        <nav aria-label="Primary navigation" className="hidden md:block">
          <ul className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-white/82">
            {navItems.map((item) => (
              <li key={item.href}>
                <Link className="transition-colors hover:text-white" href={item.href}>
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="hidden items-center gap-2 md:flex">
          <Button
            className="border-white/20 text-white hover:bg-white/10"
            href={isAuthenticated ? "/account" : "/account/sign-in"}
            variant="ghost"
          >
            {isAuthenticated ? "Account" : "Sign in"}
          </Button>
          {isAuthenticated ? (
            <Button
              className="border-white/20 text-white hover:bg-white/10"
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
          <Button
            className="border-white/20 text-white hover:bg-white/10"
            href="/admin/sign-in"
            variant="ghost"
          >
            Staff Login
          </Button>
          <Button href="/classes" variant="primary">
            View Upcoming Classes
          </Button>
        </div>
        {isMenuOpen ? (
          <nav
            aria-label="Mobile primary navigation"
            className="md:hidden"
            id="mobile-primary-nav"
          >
            <ul className="space-y-2 border-t border-white/10 pt-2">
              {navItems.map((item) => (
                <li key={item.href}>
                  <Link
                    className="block rounded-md px-3 py-3 text-base text-white/90 transition-colors hover:bg-white/10 hover:text-white"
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
              <li>
                <Link
                  className="block rounded-md px-3 py-3 text-base font-semibold text-white/90 transition-colors hover:bg-white/10 hover:text-white"
                  href="/admin/sign-in"
                  onClick={() => setIsMenuOpen(false)}
                >
                  Staff Login
                </Link>
              </li>
            </ul>
          </nav>
        ) : null}
      </div>
    </header>
  );
}
