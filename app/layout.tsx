import type { Metadata } from "next";
import { ConvexAuthNextjsServerProvider } from "@convex-dev/auth/nextjs/server";
import { Archivo, Geist_Mono, Source_Sans_3 } from "next/font/google";
import { ConvexClientProvider } from "@/app/convex-client-provider";
import { AppShell } from "@/components/layout/app-shell";
import { getSiteSettings } from "@/lib/sanity/site-settings";
import "./globals.css";

const archivo = Archivo({
  variable: "--font-archivo",
  subsets: ["latin"],
});

const sourceSans = Source_Sans_3({
  variable: "--font-source-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "NorCal MedTac",
  description:
    "Professional medical, defensive, workplace, and group training in Northern California.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const siteSettings = await getSiteSettings();

  return (
    <html
      lang="en"
      className={`${archivo.variable} ${sourceSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <ConvexAuthNextjsServerProvider>
          <ConvexClientProvider>
            <AppShell
              siteSettings={{
                businessName: siteSettings.businessName,
                logo: siteSettings.logo,
                logoAlt: siteSettings.logoAlt,
              }}
            >
              {children}
            </AppShell>
          </ConvexClientProvider>
        </ConvexAuthNextjsServerProvider>
      </body>
    </html>
  );
}
