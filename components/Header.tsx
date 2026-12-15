"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Icon } from "./Icons";
import { ThemeToggle } from "./ThemeToggle";
import type { Dictionary, Locale } from "@/app/[lang]/dictionaries";

type HeaderDictionary = Pick<Dictionary, "header" | "nav"> & { audit: Pick<Dictionary["audit"], "nav"> };

/**
 * Header from the client's final design: thin navy bar ("KLUBI SPORTIV TIRANA" /
 * "THEMELUAR 15 GUSHT 1920"), then crest + KS TIRANA and the menu
 * Disiplinat · Akademia · Kalendari · Lajme · Revista · Klubi · Partnerët · Kontakt · SQ / EN.
 */
export function Header({ lang, dict }: { lang: Locale; dict: HeaderDictionary }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- closes the mobile menu on route change
    setOpen(false);
  }, [pathname]);

  // While the mobile menu is open: lock page scroll, close on Escape.
  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const desktop = window.matchMedia("(min-width: 80rem)");
    const closeOnDesktop = () => { if (desktop.matches) setOpen(false); };
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      menuButton.current?.focus();
    };
    window.addEventListener("keydown", onKey);
    desktop.addEventListener("change", closeOnDesktop);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
      desktop.removeEventListener("change", closeOnDesktop);
    };
  }, [open]);

  const rest = pathname.replace(/^\/(sq|en)/, "") || "";
  const n = dict.nav;
  const links: { href: string; label: string; children?: { href: string; label: string }[] }[] = [
    { href: `/${lang}/sportet`, label: n.sports },
    { href: `/${lang}/akademia`, label: n.academy },
    { href: `/${lang}/kalendari`, label: n.calendar },
    { href: `/${lang}/lajme`, label: n.media, children: [
      { href: `/${lang}/lajme`, label: n.media },
      { href: `/${lang}/media`, label: dict.audit.nav.mediaCenter },
    ] },
    { href: `/${lang}/revista`, label: n.magazine },
    {
      href: `/${lang}/klubi`,
      label: n.club,
      children: [
        { href: `/${lang}/klubi`, label: n.history },
        { href: `/${lang}/nderkombetare`, label: dict.audit.nav.international },
      ],
    },
    { href: `/${lang}/partneret`, label: n.partners },
    { href: `/${lang}/kontakt`, label: n.contact },
  ];
  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  const langSwitch = (
    <span className="flex items-center gap-1.5 font-display text-[1.2rem] font-extrabold text-strong">
      {(["sq", "en"] as const).map((code, i) => (
        <span key={code} className="flex items-center gap-1.5">
          {i > 0 && <span aria-hidden>/</span>}
          {code === lang ? (
            <span aria-current="true">{code.toUpperCase()}</span>
          ) : (
            <Link href={`/${code}${code === "en" && rest.startsWith("/lajme/") ? "/lajme" : rest}`} hrefLang={code} className="text-ink/50 transition hover:text-blue-500">
              {code.toUpperCase()}
            </Link>
          )}
        </span>
      ))}
    </span>
  );

  return (
    <header
      // Named so page transitions keep the header still while content moves.
      style={{ viewTransitionName: "site-header" }}
      className={`site-header sticky top-0 z-50 transition-shadow duration-300 ${scrolled ? "shadow-[0_2px_24px_rgba(2,31,72,0.12)]" : ""}`}
    >
      <div className="stripes bg-navy-900 text-white">
        <div className="wrap flex h-7 items-center justify-between font-display text-[0.9rem] font-extrabold uppercase tracking-[0.08em]">
          <p>{dict.header.club}</p>
          <p className="hidden sm:block">{dict.header.founded}</p>
        </div>
      </div>

      <div className="border-b border-line bg-[var(--color-header)]">
        <div className="wrap flex h-16 items-center justify-between gap-6 lg:h-[72px]">
          <Link href={`/${lang}`} className="flex shrink-0 items-center gap-3" aria-label="KS Tirana">
            <Image src="/images/ks-tirana-crest.png" alt="" width={39} height={48} priority className="h-11 w-auto" />
            <span className="font-display text-[1.9rem] font-extrabold leading-none text-strong lg:text-[2.2rem]">
              KS TIRANA
            </span>
          </Link>

          <nav className="hidden items-center gap-6 xl:flex 2xl:gap-8" aria-label={n.home}>
            {links.map((l) => {
              const active = isActive(l.href) || (l.children?.some((c) => isActive(c.href)) ?? false);
              return (
                <div key={l.href} className="group relative">
                  <Link
                    href={l.href}
                    aria-current={active ? "page" : undefined}
                    className={`flex h-[72px] items-center gap-1 font-display text-[1.2rem] font-extrabold uppercase tracking-[0.03em] transition-colors ${
                      active ? "text-blue-500" : "text-strong hover:text-blue-500"
                    }`}
                  >
                    {l.label}
                    {l.children && <Icon name="chevronDown" className="h-3.5 w-3.5 opacity-60" />}
                  </Link>
                  {l.children && (
                    <div className="invisible absolute left-1/2 top-full z-10 w-60 -translate-x-1/2 translate-y-1 opacity-0 transition group-focus-within:visible group-focus-within:translate-y-0 group-focus-within:opacity-100 group-hover:visible group-hover:translate-y-0 group-hover:opacity-100">
                      <ul className="mt-px border border-t-0 border-line bg-card py-2 shadow-[var(--shadow-card)]">
                        {l.children.map((c) => (
                          <li key={c.href}>
                            <Link
                              href={c.href}
                              className={`block px-5 py-2.5 text-sm font-semibold transition hover:bg-surface hover:text-blue-500 ${
                                pathname === c.href ? "text-blue-500" : "text-strong"
                              }`}
                            >
                              {c.label}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              );
            })}
            {langSwitch}
            <ThemeToggle label={dict.header.theme} />
          </nav>

          <div className="flex items-center gap-2 xl:hidden">
            <ThemeToggle label={dict.header.theme} />
            <button
              ref={menuButton}
              type="button"
              aria-label={dict.header.menu}
              aria-expanded={open}
              aria-controls="mobile-menu"
              onClick={() => setOpen((v) => !v)}
              className="relative flex h-10 w-10 items-center justify-center rounded-md text-strong"
            >
              {/* Three bars that fold into an X. */}
              {[-7, 0, 7].map((y, i) => (
                <span
                  key={y}
                  className="absolute h-[2px] w-6 rounded-full bg-current motion-safe:transition-[transform,opacity] motion-safe:duration-200"
                  style={{
                    transform: open ? (i === 1 ? "scaleX(0)" : `rotate(${i === 0 ? 45 : -45}deg)`) : `translateY(${y}px)`,
                    opacity: open && i === 1 ? 0 : 1,
                  }}
                />
              ))}
            </button>
          </div>
        </div>
      </div>

      {open && (
        <div id="mobile-menu" className="fixed inset-x-0 bottom-0 top-[92px] z-40 flex flex-col overflow-y-auto overscroll-contain bg-paper lg:top-[100px] xl:hidden">
          <nav className="wrap flex flex-1 flex-col pt-2" aria-label={dict.header.menu}>
            <ul>
              {links.map((l) => (
                <li key={l.href} className="border-b border-line">
                  <Link
                    href={l.href}
                    className={`font-display flex py-3.5 text-3xl font-extrabold uppercase ${isActive(l.href) ? "text-blue-500" : "text-strong"}`}
                  >
                    {l.label}
                  </Link>
                  {"children" in l && l.children && (
                    <ul className="-mt-1 flex flex-wrap gap-x-5 gap-y-2 pb-3.5">
                      {l.children.map((c) => (
                        <li key={c.href}>
                          <Link href={c.href} className="text-sm font-semibold text-ink/70 hover:text-blue-500">
                            {c.label}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              ))}
            </ul>
            <div className="mt-auto py-8">{langSwitch}</div>
          </nav>
        </div>
      )}
    </header>
  );
}
