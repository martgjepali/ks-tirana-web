import { notFound } from "next/navigation";
import { getDictionary, hasLocale } from "../dictionaries";
import { getNews } from "@/lib/data/site";
import { NewsCard } from "@/components/NewsCard";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata({ params }: PageProps<"/[lang]/nderkombetare">) {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const t = (await getDictionary(lang)).audit.international;
  return pageMetadata(lang, "/nderkombetare", `${t.title} · KS Tirana`, t.description);
}

export default async function International({ params }: PageProps<"/[lang]/nderkombetare">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const [dict, news] = await Promise.all([getDictionary(lang), getNews(lang, 48, { category: "nderkombetare" })]);
  const t = dict.audit.international;
  return <>
    <section className="bg-navy-900 text-white"><div className="wrap py-12 lg:py-16">
      <h1 className="display max-w-4xl text-4xl [overflow-wrap:anywhere] sm:text-6xl">{t.title}</h1>
      <p className="mt-4 max-w-xl text-white/90">{t.description}</p>
    </div></section>
    <section className="wrap py-8 lg:py-12">
      {news.length ? <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{news.map((item) =>
        <li key={item.slug}><NewsCard item={item} href={`/${lang}/lajme/${item.slug}`} label={t.title} /></li>)}</ul> : <p className="text-ink/75">{t.empty}</p>}
    </section>
  </>;
}
