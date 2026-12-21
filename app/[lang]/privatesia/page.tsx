import { notFound } from "next/navigation";
import { getDictionary, hasLocale } from "../dictionaries";
import { getSiteSettings } from "@/lib/data/club";
import { pageMetadata } from "@/lib/seo";
import { PageHero } from "@/components/PageHero";

export async function generateMetadata({ params }: PageProps<"/[lang]/privatesia">) {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const t = (await getDictionary(lang)).audit.privacy;
  return pageMetadata(lang, "/privatesia", `${t.title} · KS Tirana`, t.description);
}

export default async function Privacy({ params }: PageProps<"/[lang]/privatesia">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const [dict, { contact }] = await Promise.all([getDictionary(lang), getSiteSettings()]);
  const t = dict.audit.privacy;
  const sections = [
    { title: t.applications, body: dict.audit.academy.privacy },
    { title: t.messages, body: dict.audit.contact.privacy },
    { title: t.tickets, body: t.ticketsBody },
    { title: t.safeguards, body: `${t.access} ${t.emailBody}` },
  ];
  return <>
    <PageHero title={t.title} body={t.description} />
    <article className="wrap wrap-narrow py-10 lg:py-14">
      {sections.map(({ title, body }) => <section key={title} className="mt-9 first:mt-0"><h2 className="section-label">{title}</h2><p className="mt-3 text-ink/80">{body}</p></section>)}
      <p className="mt-9 text-ink/80">{t.questions} <a className="font-semibold text-blue-500 underline" href={`mailto:${contact.email}`}>{contact.email}</a></p>
    </article>
  </>;
}
