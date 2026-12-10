import type { SiteSettings } from "@/lib/club";

export const CONTACT_FIELDS: { key: keyof SiteSettings["contact"]; label: string; type?: "tel" | "email"; optional?: boolean }[] = [
  { key: "venue", label: "Emri i ambientit" },
  { key: "address", label: "Adresa" },
  { key: "phone", label: "Telefoni", type: "tel" },
  { key: "email", label: "Email", type: "email" },
  { key: "academyEmail", label: "Email i Akademisë", type: "email", optional: true },
  { key: "pressName", label: "Personi përgjegjës për median", optional: true },
  { key: "pressRole", label: "Roli i personit për median", optional: true },
  { key: "pressPhone", label: "Telefoni për median", type: "tel", optional: true },
  { key: "pressEmail", label: "Email për median", type: "email", optional: true },
  { key: "partnershipEmail", label: "Email për partneritetet", type: "email", optional: true },
];

export const MEDIA_FIELDS: { key: keyof SiteSettings["media"]; label: string }[] = [
  { key: "logosUrl", label: "Lidhja e logove zyrtare" },
  { key: "guidelinesUrl", label: "Lidhja e udhëzuesit të identitetit" },
  { key: "archiveUrl", label: "Lidhja e arkivit zyrtar të fotografive" },
];

export const ASSET_FIELDS = [
  { key: "ticket0", label: "Imazhi i parë i biletave", pdf: false },
  { key: "ticket1", label: "Imazhi i dytë i biletave", pdf: false },
  { key: "mediaKitUrl", label: "Paketa për median (PDF)", pdf: true },
  { key: "orgChartPdfUrl", label: "Organigrama (PDF)", pdf: true },
  { key: "disciplinesHeroUrl", label: "Fotoja kryesore e faqes Disiplinat", pdf: false },
] as const;

type Asset = (typeof ASSET_FIELDS)[number]["key"];

export function assetValue(settings: SiteSettings, key: Asset) {
  if (key === "ticket0") return settings.tickets.images[0] ?? "";
  if (key === "ticket1") return settings.tickets.images[1] ?? "";
  return settings[key];
}

export function setAsset(settings: SiteSettings, key: Asset, url: string) {
  if (key === "ticket0") settings.tickets.images[0] = url;
  else if (key === "ticket1") settings.tickets.images[1] = url;
  else settings[key] = url;
}
