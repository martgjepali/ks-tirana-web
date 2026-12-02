import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getDictionary, hasLocale } from "../dictionaries";
import { getPartners, getSiteSettings, type Partner } from "@/lib/data/club";
import { getHeroPhoto } from "@/lib/data/site";
import { MediaImage } from "@/components/MediaImage";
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
    <h2 className="text-2xl font-extrabold text-strong">{title}</h2>
    <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
      {partners.map(({ id, logo, name, website }) => {
        const image = <Image src={logo} alt={name} width={144} height={64} sizes="144px" unoptimized={!logo.startsWith("/images/")} className="h-16 w-full max-w-36 object-contain" />;
        const style = "flex h-24 items-center justify-center border border-line bg-white px-4";
        return <li key={id}>{website ? <a href={website} target="_blank" rel="noreferrer" className={`${style} hover:border-blue-500`}>{image}</a> : <div className={style}>{image}</div>}</li>;
      })}
    </ul>
  </section>;
}

export default async function PartnersPage({ params }: PageProps<"/[lang]/partneret">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const [dict, hero, { contact }, { main, sponsors, international }] = await Promise.all([
    getDictionary(lang), getHeroPhoto(lang, "basketboll-meshkuj", 3), getSiteSettings(), getPartners(),
  ]);
  const p = dict.partners;
  const t = dict.audit.partners;
  return <>
    <section className="grid bg-navy-900 text-white lg:grid-cols-2">
      <div className="flex flex-col justify-center px-6 py-12 lg:py-16 lg:pl-[max(2.5rem,calc((100vw-1360px)/2+2.5rem))]">
        <h1 className="display text-4xl [overflow-wrap:anywhere] sm:text-6xl">{p.title}</h1>
        <p className="mt-4 max-w-lg text-white/90">{p.subtitle}</p>
      </div>
      {hero && <MediaImage photo={hero} alt="" sizes="(min-width: 1024px) 50vw, 100vw" priority className="min-h-48 lg:min-h-72" />}
    </section>
    <div className="wrap space-y-9 py-8 lg:py-12">
      {main && <PartnerGroup title={t.institutional} partners={[main]} />}
      <PartnerGroup title={t.official} partners={sponsors} />
      <PartnerGroup title={t.international} partners={international} />
      <Link href={`/${lang}/nderkombetare`} className="link-arrow">{t.projects}<Icon name="arrowRight" className="h-4 w-4" /></Link>
      <section className="flex flex-wrap items-center justify-between gap-5 bg-navy-900 p-6 text-white sm:p-8">
        <div><h2 className="text-2xl font-extrabold">{p.ctaTitle}</h2><p className="mt-2 text-white/90">{t.body}</p></div>
        {contact.partnershipEmail
          ? <a href={`mailto:${contact.partnershipEmail}?subject=${encodeURIComponent(p.ctaTitle)}`} className="btn btn-primary">{p.cta}</a>
          : <Link href={`/${lang}/kontakt?subjekti=partner`} className="btn btn-primary">{p.cta}</Link>}
      </section>
    </div>
  </>;
}
