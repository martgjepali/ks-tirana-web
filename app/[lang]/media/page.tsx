import Link from "next/link";
import { notFound } from "next/navigation";
import { getDictionary, hasLocale } from "../dictionaries";
import { getLatestPhotos } from "@/lib/data/site";
import { getSiteSettings } from "@/lib/data/club";
import { PhotoGallery } from "@/components/PhotoGallery";
import { Icon } from "@/components/Icons";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata({ params }: PageProps<"/[lang]/media">) {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const t = (await getDictionary(lang)).audit.media;
  return pageMetadata(lang, "/media", `${t.title} · KS Tirana`, t.description);
}

export default async function MediaCentre({ params }: PageProps<"/[lang]/media">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const [dict, settings, photos] = await Promise.all([getDictionary(lang), getSiteSettings(), getLatestPhotos(lang, 10)]);
  const t = dict.audit.media;
  const resources = [
    { href: settings.mediaKitUrl, label: t.kit }, { href: settings.media.logosUrl, label: t.logos },
    { href: settings.media.guidelinesUrl, label: t.guidelines }, { href: settings.media.archiveUrl, label: t.archive },
  ].filter(({ href }) => href);
  const press = settings.contact.pressEmail;
  return (
    <>
      <section className="bg-navy-900 text-white"><div className="wrap py-12 lg:py-16">
        <h1 className="display text-4xl [overflow-wrap:anywhere] sm:text-6xl">{t.title}</h1>
        <p className="mt-4 max-w-xl text-white/90">{t.description}</p>
      </div></section>
      <div className="wrap space-y-10 py-8 lg:py-12">
        <div className="flex flex-wrap gap-3">
          <Link href={`/${lang}/lajme?filtri=press`} className="btn btn-primary">{t.press}<Icon name="arrowRight" className="h-4 w-4" /></Link>
          <a href={press ? `mailto:${press}` : `/${lang}/kontakt?subjekti=media`} className="btn btn-ghost">{t.pressContact}</a>
        </div>
        {resources.length > 0 && <ul className="divide-y divide-line border-y border-line">
          {resources.map(({ href, label }) => <li key={label}><a href={href} target="_blank" rel="noreferrer" className="flex min-h-12 items-center gap-3 py-3 font-semibold text-blue-600 hover:underline"><Icon name="download" className="h-5 w-5" />{label}</a></li>)}
        </ul>}
        {photos.length > 0 && <section id="fotot" className="scroll-mt-28"><h2 className="mb-4 text-2xl font-extrabold text-strong">{t.photos}</h2><PhotoGallery photos={photos} labels={dict.sports.lightbox} /></section>}
      </div>
    </>
  );
}
