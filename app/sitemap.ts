import type { MetadataRoute } from "next";
import { connection } from "next/server";
import { getDisciplines } from "@/lib/data/sports";
import { getNews } from "@/lib/data/site";
import { query } from "@/lib/db/pool";
import type { Locale } from "@/lib/data/locale";
import { pageUrl, publicPaths, siteIndexable } from "@/lib/seo";

const languages = ["sq", "en"] as const;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await connection();
  if (!siteIndexable) return [];
  const [disciplines, newsSq, newsEn, people] = await Promise.all([
    getDisciplines("sq"), getNews("sq", 10000), getNews("en", 10000),
    query<{ discipline: string; person: string }>(
      `SELECT d.slug AS discipline, p.slug AS person FROM people p JOIN disciplines d ON p.discipline_id = d.id
       WHERE d.is_published AND p.is_published AND p.consent_confirmed ORDER BY d.slug, p.slug`),
  ]);
  const bilingual = (path: string) => ({ sq: pageUrl("sq", path), en: pageUrl("en", path) });
  const entry = (lang: Locale, path: string) => ({ url: pageUrl(lang, path), alternates: { languages: bilingual(path) } });
  const english = new Set(newsEn.map((news) => news.slug));
  const paths = [...publicPaths, ...disciplines.map(({ slug }) => `/sportet/${slug}`),
    ...people.map(({ discipline, person }) => `/sportet/${discipline}/${person}`)];
  return [
    ...paths.flatMap((path) => languages.map((lang) => entry(lang, path))),
    ...newsSq.flatMap((news) => {
      const path = `/lajme/${news.slug}`;
      return english.has(news.slug) ? languages.map((lang) => entry(lang, path)) : [{ url: pageUrl("sq", path) }];
    }),
  ];
}
