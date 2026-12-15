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
      className="grid h-11 w-11 shrink-0 place-items-center text-white/85 transition hover:bg-white/10 hover:text-white"
    >
      <Icon name={name} className="h-5 w-5" />
    </a>
  ));
  const sections = [
    { title: f.club, links: [[n.history, "/klubi"], [n.partners, "/partneret"], [a.international, "/nderkombetare"]] },
    { title: f.sports, links: [[n.sports, "/sportet"], [n.academy, "/akademia"], [n.calendar, "/kalendari"], [f.join, "/akademia/apliko"]] },
    { title: f.media, links: [[n.media, "/lajme"], [n.magazine, "/revista"], [a.mediaCenter, "/media"]] },
  ];
  const heading = "font-display text-2xl font-extrabold uppercase tracking-[0.02em] lg:text-[1.75rem]";
  return (
    <footer className="stripes bg-navy-900 text-white">
      <div className="wrap py-10 lg:py-16">
        <Link href={`/${lang}`} className="inline-flex items-center gap-3">
          <Image src="/images/ks-tirana-crest.png" alt="" width={39} height={48} className="h-12 w-auto" />
          <span className="font-display text-3xl font-extrabold lg:text-4xl">KS TIRANA</span>
        </Link>
        {/* The club's identifying line, large as in the design. */}
        <p className="display mt-6 text-[clamp(2.75rem,1.2rem+6.5vw,7.5rem)] text-white" lang="sq">NE JEMI TIRONA <span className="whitespace-nowrap">· EST. 1920</span></p>
        <div className="mt-8 grid grid-cols-2 gap-x-5 gap-y-8 border-t border-white/15 pt-8 lg:mt-10 lg:grid-cols-4 lg:pt-10">
          {sections.map(({ title, links }) => (
            <nav key={title} aria-label={title}>
              <h2 className={heading}>{title}</h2>
              <ul className="mt-4 space-y-3 text-[0.95rem] text-white/80 lg:text-base">
                {links.map(([label, href]) => <li key={href}><Link href={`/${lang}${href}`} className="hover:text-white hover:underline">{label}</Link></li>)}
              </ul>
            </nav>
          ))}
          <div>
            <h2 className={heading}>{f.contact}</h2>
            <ul className="mt-4 space-y-3 text-[0.95rem] text-white/80 lg:text-base">
              <li>{f.location}</li>
              <li><a className="break-words hover:text-white hover:underline" href={`mailto:${settings.contact.email}`}>{settings.contact.email}</a></li>
              <li><Link className="hover:text-white hover:underline" href={`/${lang}/kontakt`}>{n.contact}</Link></li>
            </ul>
            {socials.length > 0 && <div className="-ml-3 mt-4 hidden gap-1 lg:flex">{socialLinks}</div>}
          </div>
          {/* Phones: the icons get their own full-width row, evenly spaced on one line. */}
          {socials.length > 0 && <div className="col-span-2 flex items-center gap-4 border-t border-white/15 pt-6 lg:hidden">{socialLinks}</div>}
        </div>
      </div>
      <div className="border-t border-white/15">
        <div className="wrap flex flex-wrap justify-between gap-3 py-5 text-sm text-white/75">
          <p>© {new Date().getFullYear()} Klubi Sportiv Tirana. {dict.footer.rights}</p>
          <Link href={`/${lang}/privatesia`} className="font-semibold text-white hover:underline">{a.privacy}</Link>
        </div>
      </div>
    </footer>
  );
}
