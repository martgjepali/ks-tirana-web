import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getDictionary, hasLocale } from "../dictionaries";
import { getNews } from "@/lib/data/site";
import { getPartners, getProjects, type Project } from "@/lib/data/club";
import { NewsCard } from "@/components/NewsCard";
import { Icon } from "@/components/Icons";
import { StaggerGroup, StaggerItem } from "@/components/motion/Reveal";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata({ params }: PageProps<"/[lang]/nderkombetare">) {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const t = (await getDictionary(lang)).audit.international;
  return pageMetadata(lang, "/nderkombetare", `${t.title} · KS Tirana`, t.description);
}

/** "Marrëdhëniet ndërkombëtare dhe projektet": relations and projects (admin → Projektet), the international network and related news. */
export default async function International({ params }: PageProps<"/[lang]/nderkombetare">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const [dict, projects, partners, news] = await Promise.all([
    getDictionary(lang), getProjects(lang), getPartners(), getNews(lang, 6, { category: "nderkombetare" }),
  ]);
  const t = dict.audit.international;
  const groups = ([["marredheniet", t.relations, "international"], ["projektet", t.projects, "project"]] as const)
    .map(([id, title, kind]) => ({ id, title, items: projects.filter((p) => p.kind === kind) }))
    .filter((g) => g.items.length > 0);
  const empty = groups.length === 0 && partners.international.length === 0 && news.length === 0;

  const card = (p: Project) => (
    <article className="flex h-full flex-col bg-surface">
      {p.image && (
        <div className="relative aspect-[16/9] overflow-hidden bg-navy-900">
          <Image src={p.image} alt="" fill unoptimized sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 100vw" className="object-cover" />
        </div>
      )}
      <div className="flex flex-1 flex-col p-6">
        {(p.period || p.country) && (
          <p className="text-xs font-bold uppercase tracking-wider text-blue-600">{[p.period, p.country].filter(Boolean).join(" · ")}</p>
        )}
        <h3 className="font-display mt-1 text-xl font-extrabold text-strong">{p.title}</h3>
        {p.partner && <p className="mt-1 text-sm text-ink/70">{t.partner}: {p.partner}</p>}
        {p.summary && <p className="mt-3 text-sm leading-relaxed text-ink/80">{p.summary}</p>}
        {p.body && <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-ink/70">{p.body}</p>}
        {p.link && (
          <a href={p.link} target="_blank" rel="noreferrer" className="link-arrow mt-auto pt-4">
            {t.visit}<Icon name="external" className="h-3.5 w-3.5" />
          </a>
        )}
      </div>
    </article>
  );

  return <>
    <section className="stripes bg-navy-900 text-white"><div className="wrap py-12 lg:py-16">
      <h1 className="display max-w-4xl text-4xl [overflow-wrap:anywhere] sm:text-6xl">{t.title}</h1>
      <p className="mt-4 max-w-xl text-white/90">{t.description}</p>
    </div></section>

    {groups.map((g) => (
      <section key={g.id} id={g.id} className="wrap scroll-mt-28 py-8 lg:py-12">
        <h2 className="section-label">{g.title}</h2>
        <StaggerGroup className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {g.items.map((p) => <StaggerItem key={p.slug}>{card(p)}</StaggerItem>)}
        </StaggerGroup>
      </section>
    ))}

    {partners.international.length > 0 && (
      <section className="bg-surface py-8 lg:py-12">
        <div className="wrap">
          <h2 className="section-label">{t.network}</h2>
          <ul className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-6">
            {partners.international.map((p) => (
              <li key={p.id} className="flex h-24 items-center justify-center bg-paper p-4">
                <Image src={p.logo} alt={p.name} width={160} height={64} unoptimized className="max-h-14 w-auto object-contain" />
              </li>
            ))}
          </ul>
        </div>
      </section>
    )}

    {news.length > 0 && (
      <section className="wrap py-8 lg:py-12">
        <h2 className="section-label">{t.news}</h2>
        <ul className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{news.map((item) =>
          <li key={item.slug}><NewsCard item={item} href={`/${lang}/lajme/${item.slug}`} label={t.title} /></li>)}</ul>
      </section>
    )}

    <section className="wrap py-8 lg:py-12">
      {empty && <p className="text-ink/75">{t.empty}</p>}
      <Link href={`/${lang}/kontakt`} className="link-arrow mt-4">{t.contact}<Icon name="arrowRight" className="h-3.5 w-3.5" /></Link>
    </section>
  </>;
}
