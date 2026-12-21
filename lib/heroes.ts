/**
 * Every page photo that can be changed in /admin → Fotot kryesore.
 * `fallback` is the automatic photo used until one is chosen: the n-th wide
 * photo of that discipline (or of any discipline when it has none).
 */
export const PAGE_HEROES = [
  { key: "kalendari", label: "Kalendari", path: "/kalendari", group: "page", fallback: ["basketboll-meshkuj", 2] },
  { key: "sportet", label: "Disiplinat", path: "/sportet", group: "page", fallback: ["atletike", 1] },
  { key: "akademia", label: "Akademia", path: "/akademia", group: "page", fallback: ["basketboll-meshkuj", 4] },
  { key: "akademia-stafi", label: "Akademia · Stafi", path: "/akademia/stafi", group: "page", fallback: ["basketboll-meshkuj", 5] },
  { key: "akademia-apliko", label: "Akademia · Apliko", path: "/akademia/apliko", group: "page", fallback: ["basketboll-femra", 3] },
  { key: "klubi", label: "Historia e klubit", path: "/klubi", group: "page", fallback: ["volejboll-meshkuj", 0] },
  { key: "klubi-drejtimi", label: "Struktura organizative", path: "/klubi/drejtimi", group: "page", fallback: ["volejboll-femra", 1] },
  { key: "lajme", label: "Lajme", path: "/lajme", group: "page", fallback: ["atletike", 2] },
  { key: "media", label: "Qendra për median", path: "/media", group: "page", fallback: ["volejboll-femra", 4] },
  { key: "nderkombetare", label: "Projektet ndërkombëtare", path: "/nderkombetare", group: "page", fallback: ["basketboll-femra", 4] },
  { key: "partneret", label: "Partnerët", path: "/partneret", group: "page", fallback: ["basketboll-meshkuj", 3] },
  { key: "kontakt", label: "Kontakt", path: "/kontakt", group: "page", fallback: ["volejboll-femra", 3] },
  { key: "kerkim", label: "Kërkimi", path: "/kerkim", group: "page", fallback: ["volejboll-meshkuj", 2] },
  { key: "dyqani", label: "Dyqani", path: "/dyqani", group: "page", fallback: ["volejboll-femra", 2] },
  { key: "home-akademia", label: "Faqja kryesore · Akademia", path: "/", group: "section", fallback: ["basketboll-meshkuj", 1] },
  { key: "klubi-citati", label: "Historia · Fotoja e citatit", path: "/klubi", group: "section", fallback: ["volejboll-femra", 2] },
  { key: "drejtimi-ekipi", label: "Struktura · Fotoja e ekipit", path: "/klubi/drejtimi", group: "section", fallback: ["basketboll-femra", 1] },
  { key: "dyqani-tifozet", label: "Dyqani · Fotoja e tifozëve", path: "/dyqani", group: "section", fallback: ["basketboll-femra", 2] },
] as const satisfies readonly { key: string; label: string; path: string; group: "page" | "section"; fallback: readonly [string, number] }[];

export type HeroKey = (typeof PAGE_HEROES)[number]["key"];
export type HeroPosition = "top" | "center" | "bottom";

export const HERO_POSITIONS: { value: HeroPosition; label: string; css: string }[] = [
  { value: "top", label: "Lart (fytyrat në krye të fotos)", css: "center 15%" },
  { value: "center", label: "Në mes", css: "center 45%" },
  { value: "bottom", label: "Poshtë", css: "center 80%" },
];

export const heroPositionCss = (value: string | null | undefined, fallback = "center 35%") =>
  HERO_POSITIONS.find((p) => p.value === value)?.css ?? fallback;

export const isHeroKey = (value: unknown): value is HeroKey =>
  typeof value === "string" && PAGE_HEROES.some((h) => h.key === value);
