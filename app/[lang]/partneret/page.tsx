import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getDictionary, hasLocale } from "../dictionaries";
import { getPartners, getSiteSettings, type Partner } from "@/lib/data/club";
import { getPageHero } from "@/lib/data/heroes";
import { PageHero } from "@/components/PageHero";
import { Icon } from "@/components/Icons";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata({ params }: PageProps<"/[lang]/partneret">) {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const p = (await getDictionary(lang)).partners;
  return pageMetadata(lang, "/partneret", `${p.title} · KS Tirana`, p.subtitle);
}

function PartnerGroup({ title, partners }: { title: string; partners: Partner[] }) {
  if (!partners.length) return null;
  return <section>
    <h2 className="section-label">{title}</h2>
    <ul className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
      {partners.map(({ id, logo, name, website }) => {
        const image = <Image src={logo} alt={name} width={144} height={64} sizes="144px" unoptimized={!logo.startsWith("/images/")} className="h-16 w-full max-w-36 object-contain" />;
        const style = "flex h-28 items-center justify-center border border-line bg-white px-5 shadow-[0_4px_16px_rgba(2,31,72,0.06)]";
        return <li key={id}>{website ? <a href={website} target="_blank" rel="noreferrer" className={`${style} hover:border-blue-500`}>{image}</a> : <div className={style}>{image}</div>}</li>;
      })}
    </ul>
  </section>;
}

export default async function PartnersPage({ params }: PageProps<"/[lang]/partneret">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const [dict, hero, { contact }, { main, sponsors, international }] = await Promise.all([
    getDictionary(lang), getPageHero(lang, "partneret"), getSiteSettings(), getPartners(),
  ]);
  const p = dict.partners;
  const t = dict.audit.partners;
  return <>
    <PageHero title={p.title} body={p.subtitle} hero={hero} />
    <div className="wrap space-y-12 py-10 lg:py-14">
      {main && <PartnerGroup title={t.institutional} partners={[main]} />}
      <PartnerGroup title={t.official} partners={sponsors} />
      <PartnerGroup title={t.international} partners={international} />
      <Link href={`/${lang}/nderkombetare`} className="link-arrow">{t.projects}<Icon name="arrowRight" className="h-4 w-4" /></Link>
      <section className="stripes flex flex-wrap items-center justify-between gap-5 bg-navy-900 p-6 text-white sm:p-8">
        <div><h2 className="display text-3xl lg:text-4xl">{p.ctaTitle}</h2><p className="mt-2 text-white/90">{t.body}</p></div>
        {contact.partnershipEmail
          ? <a href={`mailto:${contact.partnershipEmail}?subject=${encodeURIComponent(p.ctaTitle)}`} className="btn btn-primary">{p.cta}</a>
          : <Link href={`/${lang}/kontakt?subjekti=partner`} className="btn btn-primary">{p.cta}</Link>}
      </section>
    </div>
  </>;
}
