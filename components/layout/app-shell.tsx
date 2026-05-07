"use client";

import { usePathname } from "next/navigation";
import { Footer } from "@/components/layout/footer";
import { Header } from "@/components/layout/header";

type AppShellProps = {
  children: React.ReactNode;
  siteSettings: {
    businessName: string;
    logo: string;
    logoAlt: string;
  };
};

export function AppShell({ children, siteSettings }: AppShellProps) {
  const pathname = usePathname();
  const isStudioRoute = pathname.startsWith("/studio");
  const isAdminRoute = pathname.startsWith("/admin");

  if (isStudioRoute || isAdminRoute) {
    return <main className="min-h-full">{children}</main>;
  }

  return (
    <>
      <Header siteSettings={siteSettings} />
      <main className="flex-1">{children}</main>
      <Footer />
    </>
  );
}
