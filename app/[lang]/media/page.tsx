import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getDictionary, hasLocale } from "../dictionaries";
import { getMediaPhotos } from "@/lib/data/site";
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

/** Official logo files, always available to journalists (public/images). */
const LOGOS = [
  { key: "logoCrest", src: "/images/ks-tirana-crest.png", width: 498, height: 615, file: "ks-tirana-stema.png" },
  { key: "logoHorizontal", src: "/images/ks-tirana-logo-horizontal.png", width: 1605, height: 611, file: "ks-tirana-logo.png" },
] as const;

export default async function MediaCentre({ params }: PageProps<"/[lang]/media">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  // Two photos per discipline, interleaved, so every sport of the club is represented.
  const [dict, settings, photos] = await Promise.all([getDictionary(lang), getSiteSettings(), getMediaPhotos(lang, 2, 24)]);
  const t = dict.audit.media;
  const resources = [
    { href: settings.mediaKitUrl, label: t.kit }, { href: settings.media.logosUrl, label: t.logos },
    { href: settings.media.guidelinesUrl, label: t.guidelines }, { href: settings.media.archiveUrl, label: t.archive },
  ].filter(({ href }) => href);
  const c = settings.contact;
  // The media contact person from admin → Cilësimet; the club's general contact until it is set.
  const pressEmail = c.pressEmail || c.email;
  const pressPhone = c.pressPhone || c.phone;
  return (
    <>
      <section className="stripes bg-navy-900 text-white"><div className="wrap py-12 lg:py-16">
        <h1 className="display text-4xl [overflow-wrap:anywhere] sm:text-6xl">{t.title}</h1>
        <p className="mt-4 max-w-xl text-white/90">{t.description}</p>
      </div></section>
      <div className="wrap space-y-10 py-8 lg:py-12">
        <div className="flex flex-wrap gap-3">
          <Link href={`/${lang}/lajme?filtri=press`} className="btn btn-primary">{t.press}<Icon name="arrowRight" className="h-4 w-4" /></Link>
          <a href={`mailto:${pressEmail}`} className="btn btn-ghost">{t.pressContact}</a>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
          {/* Official logo */}
          <section aria-labelledby="logoja">
            <h2 id="logoja" className="mb-4 text-2xl font-extrabold text-strong">{t.logoTitle}</h2>
            <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {LOGOS.map((logo) => (
                <li key={logo.key} className="flex flex-col bg-surface p-5">
                  <div className="flex h-36 items-center justify-center">
                    <Image src={logo.src} alt="KS Tirana" width={logo.width} height={logo.height} className="max-h-32 w-auto object-contain" />
                  </div>
                  <a href={logo.src} download={logo.file} className="mt-4 inline-flex min-h-11 items-center gap-2 font-semibold text-blue-600 hover:underline">
                    <Icon name="download" className="h-5 w-5" />
                    {t[logo.key]}
                  </a>
                </li>
              ))}
            </ul>
          </section>

          {/* Media contact */}
          <section aria-labelledby="kontakti" className="flex flex-col justify-center gap-3 bg-navy-800 p-6 text-white">
            <h2 id="kontakti" className="text-2xl font-extrabold">{t.contactTitle}</h2>
            <p className="text-sm text-white/80">{t.contactBody}</p>
            {c.pressName && (
              <p>
                <span className="block text-lg font-bold">{c.pressName}</span>
                {c.pressRole && <span className="text-sm text-white/80">{c.pressRole}</span>}
              </p>
            )}
            <a href={`mailto:${pressEmail}`} className="inline-flex min-h-11 items-center gap-3 font-semibold text-sky-300 hover:underline">
              <Icon name="mail" className="h-5 w-5 shrink-0" />{pressEmail}
            </a>
            <a href={`tel:${pressPhone.replace(/[^\d+]/g, "")}`} className="inline-flex min-h-11 items-center gap-3 font-semibold text-sky-300 hover:underline">
              <Icon name="phone" className="h-5 w-5 shrink-0" />{pressPhone}
            </a>
          </section>
        </div>

        {resources.length > 0 && <ul className="divide-y divide-line border-y border-line">
          {resources.map(({ href, label }) => <li key={label}><a href={href} target="_blank" rel="noreferrer" className="flex min-h-12 items-center gap-3 py-3 font-semibold text-blue-600 hover:underline"><Icon name="download" className="h-5 w-5" />{label}</a></li>)}
        </ul>}
        {photos.length > 0 && <section id="fotot" className="scroll-mt-28">
          <h2 className="text-2xl font-extrabold text-strong">{t.photos}</h2>
          <p className="mb-4 mt-2 text-sm text-ink/70">{t.photosBody}</p>
          <PhotoGallery photos={photos} labels={dict.sports.lightbox} />
        </section>}
      </div>
    </>
  );
}
