import type { Metadata } from "next";
import { Big_Shoulders, Caveat, Inter } from "next/font/google";
import { notFound } from "next/navigation";
import "../globals.css";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { getDictionary, hasLocale, locales } from "./dictionaries";
import { ViewTransition } from "react";
import { THEME_SCRIPT } from "@/lib/theme";
import { InlineScript } from "@/components/InlineScript";
import { getSiteSettings } from "@/lib/data/club";
import { siteIndexable, siteOrigin } from "@/lib/seo";

// Handwritten accents ("Sot më mirë se dje").
const caveat = Caveat({
  variable: "--font-caveat",
  subsets: ["latin", "latin-ext"],
  preload: false,
  weight: ["600"],
});

// Condensed sports face for headings, menu and buttons.
const shoulders = Big_Shoulders({
  variable: "--font-shoulders",
  subsets: ["latin", "latin-ext"],
  axes: ["opsz"],
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const dict = await getDictionary(lang);
  return {
    metadataBase: new URL(siteOrigin),
    robots: { index: siteIndexable, follow: siteIndexable },
    title: dict.meta.title,
    description: dict.meta.description,
  };
}

export default async function RootLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const [dict, settings] = await Promise.all([getDictionary(lang), getSiteSettings()]);

  return (
    <html
      lang={lang}
      data-theme="light"
      // Lets Next.js turn off smooth scrolling while it restores scroll on navigation.
      data-scroll-behavior="smooth"
      // The inline script below sets data-theme before React hydrates.
      suppressHydrationWarning
      className={`${caveat.variable} ${shoulders.variable} ${inter.variable} antialiased`}
    >
      <head>
        <InlineScript html={THEME_SCRIPT} />
      </head>
      <body className="site flex min-h-screen flex-col bg-paper text-ink">
        <Header lang={lang} dict={{ header: dict.header, nav: dict.nav, audit: { nav: dict.audit.nav } }} />
        {/* Route changes fade the page content; the header is anchored (see globals.css). */}
        <ViewTransition update="page" enter="page" exit="page" default="none">
          <main className="flex-1">{children}</main>
        </ViewTransition>
        <Footer lang={lang} dict={dict} settings={settings} />
      </body>
    </html>
  );
}
