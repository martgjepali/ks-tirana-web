import type { MetadataRoute } from "next";
import { connection } from "next/server";
import { getDisciplines } from "@/lib/data/sports";
import { getNews } from "@/lib/data/site";
import type { Locale } from "@/lib/data/locale";
import { pageUrl, publicPaths, siteIndexable } from "@/lib/seo";

const languages = ["sq", "en"] as const;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  if (!siteIndexable) return [];
  await connection();
  const [disciplines, newsSq, newsEn] = await Promise.all([getDisciplines("sq"), getNews("sq", 10000), getNews("en", 10000)]);
  const bilingual = (path: string) => ({ sq: pageUrl("sq", path), en: pageUrl("en", path) });
  const entry = (lang: Locale, path: string) => ({ url: pageUrl(lang, path), alternates: { languages: bilingual(path) } });
  const english = new Set(newsEn.map((news) => news.slug));
  const paths = [...publicPaths, ...disciplines.map(({ slug }) => `/sportet/${slug}`)];
  return [
    ...paths.flatMap((path) => languages.map((lang) => entry(lang, path))),
    ...newsSq.flatMap((news) => {
      const path = `/lajme/${news.slug}`;
      return english.has(news.slug) ? languages.map((lang) => entry(lang, path)) : [{ url: pageUrl("sq", path) }];
    }),
  ];
}
