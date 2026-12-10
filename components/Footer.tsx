import Link from "next/link";
import Image from "next/image";
import type { Locale, Dictionary } from "@/app/[lang]/dictionaries";
import { SOCIAL_LABELS, type SiteSettings, type SocialName } from "@/lib/club";
import { Icon } from "./Icons";

export function Footer({ lang, dict, settings }: { lang: Locale; dict: Dictionary; settings: SiteSettings }) {
  const f = dict.audit.footer;
  const n = dict.nav;
  const a = dict.audit.nav;
  const socials = (Object.keys(SOCIAL_LABELS) as SocialName[]).filter((key) => settings.socials[key]);
  const socialLinks = socials.map((name) => (
    <a
      key={name}
      href={settings.socials[name]}
      target="_blank"
      rel="noreferrer"
      aria-label={SOCIAL_LABELS[name]}
      className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-white/20 text-white/85 transition hover:border-white hover:bg-white/10 hover:text-white"
    >
      <Icon name={name} className="h-5 w-5" />
    </a>
  ));
  const sections = [
    { title: f.club, links: [[n.history, "/klubi"], [n.partners, "/partneret"], [a.international, "/nderkombetare"]] },
    { title: f.sports, links: [[n.sports, "/sportet"], [n.academy, "/akademia"], [n.calendar, "/kalendari"], [f.join, "/akademia/apliko"]] },
    { title: f.media, links: [[n.media, "/lajme"], [n.magazine, "/revista"], [a.mediaCenter, "/media"]] },
  ];
  return (
    <footer className="bg-navy-900 text-white">
      <div className="wrap py-9 lg:py-12">
        <Link href={`/${lang}`} className="inline-flex items-center gap-3 font-extrabold">
          <Image src="/images/ks-tirana-crest.png" alt="" width={32} height={40} className="h-10 w-auto" />
          <span className="text-xl">KS TIRANA</span>
        </Link>
        <p className="mt-3 text-sm font-semibold text-sky-300">NE JEMI TIRONA · EST. 1920</p>
        <div className="mt-8 grid grid-cols-2 gap-x-5 gap-y-7 border-t border-white/15 pt-7 lg:grid-cols-4">
          {sections.map(({ title, links }) => (
            <nav key={title} aria-label={title}>
              <h2 className="text-sm font-bold">{title}</h2>
              <ul className="mt-3 space-y-2.5 text-sm text-white/80">
                {links.map(([label, href]) => <li key={href}><Link href={`/${lang}${href}`} className="hover:text-white hover:underline">{label}</Link></li>)}
              </ul>
            </nav>
          ))}
          <div>
            <h2 className="text-sm font-bold">{f.contact}</h2>
            <p className="mt-3 text-sm text-white/80">{f.location}</p>
            <a className="mt-2.5 block break-words text-sm text-white/80 hover:underline" href={`mailto:${settings.contact.email}`}>{settings.contact.email}</a>
            <Link className="mt-2.5 block text-sm text-white/80 hover:underline" href={`/${lang}/kontakt`}>{n.contact}</Link>
            {socials.length > 0 && <div className="mt-4 hidden gap-2 lg:flex">{socialLinks}</div>}
          </div>
          {/* Phones: the icons get their own full-width row, evenly spaced on one line. */}
          {socials.length > 0 && <div className="col-span-2 flex items-center gap-3 border-t border-white/15 pt-6 lg:hidden">{socialLinks}</div>}
        </div>
      </div>
      <div className="border-t border-white/15">
        <div className="wrap flex flex-wrap justify-between gap-3 py-4 text-xs text-white/75">
          <p>© {new Date().getFullYear()} Klubi Sportiv Tirana. {dict.footer.rights}</p>
          <Link href={`/${lang}/privatesia`} className="font-semibold hover:underline">{a.privacy}</Link>
        </div>
      </div>
    </footer>
  );
}
