import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getDictionary, hasLocale } from "../../dictionaries";
import { getArticle, getNews } from "@/lib/data/site";
import { MediaImage } from "@/components/MediaImage";
import { NewsCard } from "@/components/NewsCard";
import { Breadcrumb } from "@/components/Breadcrumb";
import { Reveal } from "@/components/motion/Reveal";
import { Icon } from "@/components/Icons";
import { JsonLd } from "@/components/JsonLd";
import { pageMetadata, pageUrl, siteOrigin } from "@/lib/seo";

export async function generateMetadata({ params }: PageProps<"/[lang]/lajme/[slug]">): Promise<Metadata> {
  const { lang, slug } = await params;
  if (!hasLocale(lang)) return {};
  const article = await getArticle(slug, lang);
  if (!article) return {};
  return pageMetadata(lang, `/lajme/${slug}`, `${article.title} · KS Tirana`,
    article.excerpt ?? (article.body.replace(/\s+/g, " ").slice(0, 155) || article.title),
    { image: article.cover?.large, translated: article.translated, publishedTime: article.publishedAt });
}

export default async function ArticlePage({ params }: PageProps<"/[lang]/lajme/[slug]">) {
  const { lang, slug } = await params;
  if (!hasLocale(lang)) notFound();
  const [dict, article, recent] = await Promise.all([getDictionary(lang), getArticle(slug, lang), getNews(lang, 6)]);
  if (!article) notFound();
  const n = dict.news;
  const label = article.discipline ?? n.categories[article.category];
  const more = recent.filter((r) => r.slug !== article.slug).slice(0, 4);
  // Body is plain text from the admin panel: blank lines separate paragraphs.
  const url = pageUrl(lang, `/lajme/${slug}`);
  const share = encodeURIComponent(url);
  const shares = [
    { label: "Facebook", icon: "facebook", href: `https://www.facebook.com/sharer/sharer.php?u=${share}` },
    { label: "LinkedIn", icon: "linkedin", href: `https://www.linkedin.com/sharing/share-offsite/?url=${share}` },
    { label: "WhatsApp", icon: "whatsapp", href: `https://wa.me/?text=${share}` },
  ] as const;
  const paragraphs = article.body.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);

  return (
    <>
      <JsonLd data={{ "@context": "https://schema.org", "@type": "NewsArticle", mainEntityOfPage: url, headline: article.title,
        datePublished: article.publishedAt, inLanguage: lang, description: article.excerpt ?? undefined,
        image: article.cover ? new URL(article.cover.large, siteOrigin).href : undefined,
        publisher: { "@type": "Organization", name: "KS Tirana", url: siteOrigin } }} />
      <article>
        <header className="bg-paper">
          <div className="wrap wrap-medium pt-8 lg:pt-10">
            <Breadcrumb items={[{ label: dict.nav.home, href: `/${lang}` }, { label: n.title, href: `/${lang}/lajme` }, { label }]} />
            <Reveal className="mt-8">
              <p className="text-xs font-bold uppercase tracking-wider">
                <span className="text-blue-500">{label}</span>
                <span className="mx-2 text-ink/30">|</span>
                <time dateTime={article.publishedAt} className="text-ink/55">
                  {article.date}
                </time>
              </p>
              <h1 className="display mt-4 text-4xl text-strong lg:text-6xl">{article.title}</h1>
              {article.excerpt && <p className="mt-5 max-w-3xl text-lg leading-relaxed text-ink/70">{article.excerpt}</p>}
            </Reveal>
          </div>
        </header>

        {article.cover && (
          <div className="wrap wrap-medium pt-8">
            <MediaImage photo={article.cover} sizes="(min-width: 1024px) 1000px, 100vw" className="aspect-[16/9] rounded-sm" priority />
          </div>
        )}

        <div className="wrap wrap-narrow py-10 lg:py-12">
          <div className="space-y-5 text-[1.0625rem] leading-relaxed text-ink/85">
            {paragraphs.map((p, i) => (
              <p key={i} className="whitespace-pre-line">
                {p}
              </p>
            ))}
          </div>
          <nav className="mt-7 flex flex-wrap items-center gap-2 border-t border-line pt-4" aria-label={dict.audit.news.share}>
            <span className="mr-2 text-sm font-bold text-strong">{dict.audit.news.share}</span>
            {shares.map(({ label, icon, href }) => <a key={label} href={href} target="_blank" rel="noreferrer" aria-label={label} className="grid h-11 w-11 place-items-center border border-line text-blue-600 hover:bg-surface"><Icon name={icon} className="h-5 w-5" /></a>)}
          </nav>
        </div>
      </article>

      {more.length > 0 && (
        <section className="bg-surface py-12 lg:py-14">
          <div className="wrap">
            <h2 className="section-label">{n.more}</h2>
            <ul className="mt-5 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {more.map((item) => (
                <li key={item.slug}>
                  <NewsCard item={item} href={`/${lang}/lajme/${item.slug}`} label={item.discipline ?? n.categories[item.category]} />
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
    </>
  );
}
