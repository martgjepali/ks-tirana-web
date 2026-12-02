import { notFound } from "next/navigation";
import { getDictionary, hasLocale } from "../dictionaries";
import { getSiteSettings } from "@/lib/data/club";
import { pageMetadata } from "@/lib/seo";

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
    { title: t.safeguards, body: t.access },
  ];
  return <article className="wrap wrap-narrow py-10 lg:py-16">
    <h1 className="text-4xl font-extrabold text-strong">{t.title}</h1>
    <p className="mt-4 text-lg text-ink/75">{t.description}</p>
    {sections.map(({ title, body }) => <section key={title} className="mt-7"><h2 className="text-xl font-extrabold text-strong">{title}</h2><p className="mt-2 text-ink/80">{body}</p></section>)}
    <p className="mt-7 text-ink/80">{t.questions} <a className="text-blue-600 underline" href={`mailto:${contact.email}`}>{contact.email}</a></p>
  </article>;
}
