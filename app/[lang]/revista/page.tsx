import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getDictionary, hasLocale } from "../dictionaries";
import { getMagazineIssues } from "@/lib/data/club";
import { FlipBook, type MagazinePage } from "@/components/FlipBook";
import { Icon } from "@/components/Icons";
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
    { kind: "image", src: issue.cover, alt: issueLabel || m.title },
    ...issue.pages.map((src, i) => ({ kind: "image" as const, src, alt: `${issueLabel} · ${i + 2}` })),
    { kind: "back", title: m.coverTitle },
  ] : [];
  const links = issues.slice(1);
  return (
    <div className="bg-navy-900 text-white">
      <section className={`wrap grid items-center gap-8 py-12 lg:py-16 ${issue ? "lg:grid-cols-[minmax(0,1fr)_minmax(0,0.75fr)]" : ""}`}>
        <div>
          <h1 className="display max-w-3xl text-5xl sm:text-6xl lg:text-7xl">{m.title}</h1>
          <p className="mt-4 text-xl font-semibold text-sky-300">{t.intro}</p>
          <p className="mt-4 max-w-lg text-white/90">{m.body}</p>
          {issue ? (
            <>
              <p className="mt-6 font-bold">{[issueLabel, issue.date].filter(Boolean).join(" · ")}</p>
              <div className="mt-4 flex flex-wrap gap-3">
                {issue.pages.length > 0 && <FlipBook pages={pages} labels={{ read: t.read, close: m.close, prev: m.prev, next: m.next, page: m.page }}
                  trigger={<button className="btn btn-primary" type="button"><Icon name="book" className="h-5 w-5" />{t.read}</button>} />}
                {issue.pages.length === 0 && issue.pdfUrl && <a href={issue.pdfUrl} className="btn btn-primary" target="_blank" rel="noreferrer"><Icon name="book" className="h-5 w-5" />{t.read}</a>}
                {issue.pdfUrl && <a href={issue.pdfUrl} className="btn btn-ghost-light" download target="_blank" rel="noreferrer"><Icon name="download" className="h-5 w-5" />{t.download}</a>}
              </div>
            </>
          ) : <p className="mt-6 border-t border-white/20 pt-5 font-bold">{t.teaser}</p>}
        </div>
        {issue && <Image src={issue.cover} alt={issueLabel || m.title} width={540} height={720} unoptimized priority className="mx-auto max-h-[32rem] w-auto max-w-full object-contain" />}
      </section>
      {links.length > 0 && (
        <section className="wrap border-t border-white/20 py-8">
          <h2 className="text-xl font-extrabold">{t.previous}</h2>
          <ul className="mt-3 flex flex-wrap gap-2">
            {links.map((i) => <li key={i.id}><Link className="btn btn-ghost-light" aria-current={i.id === issue?.id ? "page" : undefined} href={`/${lang}/revista?numri=${i.number}`}>{m.issue.replace("{n}", String(i.number))}</Link></li>)}
            {latest?.id !== issue?.id && <li><Link className="btn btn-ghost-light" href={`/${lang}/revista`}>{m.issue.replace("{n}", String(latest.number))}</Link></li>}
          </ul>
        </section>
      )}
    </div>
  );
}
