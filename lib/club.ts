/**
 * Club settings edited in /admin → Cilësimet (stored in site_settings, key "site").
 * These defaults apply until something is saved, and whenever the database is
 * unreachable, so the site never shows empty contact details.
 */

export type SocialName = "facebook" | "instagram" | "linkedin" | "youtube";

export type SiteSettings = {
  contact: { venue: string; address: string; phone: string; email: string; academyEmail: string; pressEmail: string; pressName: string; pressRole: string; pressPhone: string; partnershipEmail: string };
  socials: Record<SocialName, string>;
  tickets: { enabled: boolean; whatsapp: string; images: string[] };
  media: { logosUrl: string; guidelinesUrl: string; archiveUrl: string };
  mediaKitUrl: string;
  orgChartPdfUrl: string;
  /** Header image of the Disciplines page (admin → Cilësimet); empty = a club photo. */
  disciplinesHeroUrl: string;
};

export const DEFAULT_SETTINGS: SiteSettings = {
  contact: {
    venue: 'Pallati i Sportit "Farie Hoti"',
    address: "Rruga e Kavajës, Tiranë",
    phone: "042 227 006",
    email: "info@kstirana.al",
    academyEmail: "",
    pressEmail: "",
    // Media contact person, shown in the Media Center (Cilësimet → Kontakti).
    pressName: "",
    pressRole: "",
    pressPhone: "",
    partnershipEmail: "",
  },
  socials: {
    facebook: "",
    instagram: "",
    linkedin: "",
    youtube: "",
  },
  tickets: { enabled: false, whatsapp: "", images: [] },
  media: { logosUrl: "", guidelinesUrl: "", archiveUrl: "" },
  mediaKitUrl: "",
  orgChartPdfUrl: "",
  disciplinesHeroUrl: "",
};

export const SOCIAL_LABELS: Record<SocialName, string> = {
  facebook: "Facebook",
  instagram: "Instagram",
  linkedin: "LinkedIn",
  youtube: "YouTube",
};

export const CLUB_NAME = "Klubi Sportiv Tirana";

export const whatsappLink = (number: string, text: string) =>
  `https://wa.me/${number.replace(/\D/g, "")}?text=${encodeURIComponent(text)}`;

/** Merges a saved settings document over the defaults (missing keys keep their default). */
export function mergeSettings(saved: Partial<SiteSettings> | null | undefined): SiteSettings {
  const s = saved ?? {};
  const socials = { ...DEFAULT_SETTINGS.socials, ...s.socials };
  for (const name of Object.keys(socials) as SocialName[]) {
    if (/^https?:\/\/(?:www\.)?(?:facebook|instagram|linkedin|youtube)\.com\/?$/i.test(socials[name])) socials[name] = "";
  }
  const tickets = { ...DEFAULT_SETTINGS.tickets, ...s.tickets };
  if (tickets.whatsapp === "355690000000") tickets.whatsapp = "";
  tickets.enabled = tickets.enabled === true && /^[1-9]\d{6,14}$/.test(tickets.whatsapp);
  return {
    contact: { ...DEFAULT_SETTINGS.contact, ...s.contact },
    socials,
    tickets,
    media: { ...DEFAULT_SETTINGS.media, ...s.media },
    mediaKitUrl: s.mediaKitUrl ?? DEFAULT_SETTINGS.mediaKitUrl,
    orgChartPdfUrl: s.orgChartPdfUrl ?? DEFAULT_SETTINGS.orgChartPdfUrl,
    disciplinesHeroUrl: s.disciplinesHeroUrl ?? DEFAULT_SETTINGS.disciplinesHeroUrl,
  };
}
