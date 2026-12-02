import type { Metadata } from "next";
import type { Locale } from "@/lib/data/locale";

const rawOrigin = process.env.PUBLIC_SITE_URL ?? (process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : "http://localhost:3000");
export const siteOrigin = new URL(rawOrigin).origin;

export const siteIndexable = process.env.SITE_INDEXABLE === "true"
  && Boolean(process.env.PUBLIC_SITE_URL) && !new URL(siteOrigin).hostname.endsWith(".vercel.app")
  && (!process.env.VERCEL || process.env.VERCEL_ENV === "production");

export const publicPaths = ["", "/sportet", "/akademia", "/akademia/apliko", "/kalendari", "/lajme", "/media", "/revista", "/klubi", "/partneret", "/nderkombetare", "/kontakt", "/privatesia"] as const;

export const pageUrl = (lang: Locale, path = "") => `${siteOrigin}/${lang}${path}`;

export function pageMetadata(lang: Locale, path: string, title: string, description: string, options: {
  image?: string;
  publishedTime?: string;
  translated?: boolean;
} = {}): Metadata {
  const canonical = pageUrl(lang, path);
  return {
    title, description,
    alternates: {
      canonical,
      languages: options.translated === false ? undefined : { sq: pageUrl("sq", path), en: pageUrl("en", path), "x-default": pageUrl("sq", path) },
    },
    openGraph: {
      title, description, url: canonical, siteName: "KS Tirana",
      locale: lang === "sq" ? "sq_AL" : "en_GB",
      images: [new URL(options.image ?? "/images/ks-tirana-logo-horizontal.png", siteOrigin)],
      ...(options.publishedTime ? { type: "article" as const, publishedTime: options.publishedTime } : { type: "website" as const }),
    },
  };
}
