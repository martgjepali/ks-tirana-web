import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getDictionary, hasLocale } from "../dictionaries";
import { getMagazineIssues } from "@/lib/data/club";
import { FlipBook, type MagazinePage } from "@/components/FlipBook";
import { Icon } from "@/components/Icons";
import { PageHero } from "@/components/PageHero";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata({ params }: PageProps<"/[lang]/revista">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const [dict, [issue]] = await Promise.all([getDictionary(lang), getMagazineIssues(lang)]);
  return pageMetadata(lang, "/revista", `${dict.magazine.title} · KS Tirana`, dict.magazine.body, { image: issue?.cover });
}

export default async function Magazine({ params, searchParams }: PageProps<"/[lang]/revista">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const requested = Number((await searchParams).numri);
  const [dict, issues] = await Promise.all([getDictionary(lang), getMagazineIssues(lang)]);
  const m = dict.magazine;
  const t = dict.audit.magazine;
  const latest = issues[0];
  const issue = issues.find(({ number }) => number === requested) ?? latest;
  const issueLabel = issue && m.issue.replace("{n}", String(issue.number));
  const pages: MagazinePage[] = issue ? [
    // The uploaded pages are the whole issue, cover included (page 1 of the PDF).
    ...issue.pages.map((src, i) => ({ kind: "image" as const, src, alt: `${issueLabel} · ${i + 1}` })),
    { kind: "back", title: m.coverTitle },
  ] : [];
  const links = issues.slice(1);
  return (
    <>
      <PageHero
        title={m.title}
        body={<>
          <p className="font-display text-2xl font-extrabold uppercase text-white">{t.intro}</p>
          <p className="mt-3">{m.body}</p>
          {issue
            ? <p className="mt-5 font-bold text-white">{[issueLabel, issue.date].filter(Boolean).join(" · ")}</p>
            : <p className="mt-5 border-t border-white/20 pt-5 font-bold text-white">{t.teaser}</p>}
        </>}
        aside={issue ? <Image src={issue.cover} alt={issueLabel || m.title} width={540} height={720} unoptimized priority className="mx-auto max-h-[32rem] w-auto max-w-full object-contain shadow-2xl" /> : undefined}
      >
        {issue && (
          <div className="flex flex-wrap gap-3">
            {issue.pages.length > 0 && <FlipBook pages={pages} labels={{ read: t.read, close: m.close, prev: m.prev, next: m.next, page: m.page }}
              trigger={<button className="btn btn-white" type="button"><Icon name="book" className="h-5 w-5" />{t.read}</button>} />}
            {issue.pages.length === 0 && issue.pdfUrl && <a href={issue.pdfUrl} className="btn btn-white" target="_blank" rel="noreferrer"><Icon name="book" className="h-5 w-5" />{t.read}</a>}
            {issue.pdfUrl && <a href={issue.pdfUrl} className="btn btn-outline-light" download target="_blank" rel="noreferrer"><Icon name="download" className="h-5 w-5" />{t.download}</a>}
          </div>
        )}
      </PageHero>
      {links.length > 0 && (
        <section className="wrap py-10 lg:py-12">
          <h2 className="section-label">{t.previous}</h2>
          <ul className="mt-5 flex flex-wrap gap-2">
            {links.map((i) => <li key={i.id}><Link className="btn btn-ghost" aria-current={i.id === issue?.id ? "page" : undefined} href={`/${lang}/revista?numri=${i.number}`}>{m.issue.replace("{n}", String(i.number))}</Link></li>)}
            {latest?.id !== issue?.id && <li><Link className="btn btn-ghost" href={`/${lang}/revista`}>{m.issue.replace("{n}", String(latest.number))}</Link></li>}
          </ul>
        </section>
      )}
    </>
  );
}
