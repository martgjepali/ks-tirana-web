import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getDictionary, hasLocale } from "../dictionaries";
import Image from "next/image";
import { getHeroPhoto, getShowcasePhotos } from "@/lib/data/site";
import { getHistory } from "@/lib/data/club";
import { MediaImage } from "@/components/MediaImage";
import { HistoryTimeline } from "@/components/HistoryTimeline";
import { Reveal, StaggerGroup, StaggerItem } from "@/components/motion/Reveal";
import { pageMetadata } from "@/lib/seo";
import { Icon } from "@/components/Icons";

export async function generateMetadata({ params }: PageProps<"/[lang]/klubi">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const dict = await getDictionary(lang);
  return pageMetadata(lang, "/klubi", `${dict.nav.history} · KS Tirana`, dict.history.hero.body);
}

/** Archive-style photos for the three cards (Legjendat, Trofetë, Rekordet). */
const CARD_FROM = ["basketboll-meshkuj", "mundje-e-lire", "atletike"];

/** "HISTORIA BARDHEBLU" — client proposal, slide 09/14. */
export default async function HistoryPage({ params }: PageProps<"/[lang]/klubi">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const [dict, history, hero, quotePhoto, ...cardSets] = await Promise.all([
    getDictionary(lang),
    getHistory(lang),
    getHeroPhoto(lang, "volejboll-meshkuj"),
    getHeroPhoto(lang, "volejboll-femra", 2),
    ...CARD_FROM.map((d) => getShowcasePhotos(lang, { discipline: d, orientation: "portrait", limit: 1 })),
  ]);
  const h = dict.history;
  const hs = h.sections;
  // The three cards jump to their detailed list further down (when the club has added entries).
  const CARD_TARGETS = ["legjendat", "trofete", "rekordet"] as const;
  const cardCounts = [history.legend.length, history.trophy.length, history.record.length];

  return (
    <>
      {/* Hero with timeline */}
      <section className="relative overflow-hidden bg-navy-950 text-white">
        {hero && <MediaImage photo={hero} alt="" sizes="100vw" fill priority position="center 30%" className="hero-media archive" />}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "linear-gradient(90deg, rgba(1,26,62,0.97) 25%, rgba(1,26,62,0.7) 55%, rgba(2,46,110,0.5) 100%), linear-gradient(0deg, rgba(1,26,62,0.95), transparent 45%)",
          }}
        />
        <div className="wrap relative pb-10 pt-14 lg:pt-16">
          <Reveal className="max-w-2xl">
            <p className="eyebrow text-white/85">{h.hero.eyebrow}</p>
            <h1 className="display mt-4 text-4xl [overflow-wrap:anywhere] sm:text-6xl lg:text-[6rem]">
              <span className="block">{h.hero.title[0]}</span>
              <span className="block text-blue-400">{h.hero.title[1]}</span>
            </h1>
            <p className="mt-6 text-base leading-relaxed text-white/90 lg:text-lg">{h.hero.body}</p>
          </Reveal>
          <div className="mt-12">
            <HistoryTimeline items={h.timeline} labels={{ prev: h.prev, next: h.next }} />
          </div>
        </div>
      </section>

      {/* Legends, trophies, records */}
      <section className="grid grid-cols-1 bg-navy-950 md:grid-cols-3 md:divide-x md:divide-white/20">
        {h.cards.map((card, i) => {
          const photo = cardSets[i][0];
          return (
            <a key={card.title} href={cardCounts[i] > 0 ? `#${CARD_TARGETS[i]}` : undefined} className="group relative flex min-h-[260px] overflow-hidden text-white lg:min-h-[300px]">
              {photo && (
                <div className="absolute inset-y-0 right-0 w-3/4">
                  <MediaImage photo={photo} alt="" sizes="(min-width: 768px) 25vw, 75vw" fill position="center 25%" className="archive" />
                </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-r from-navy-950 via-navy-950/75 to-navy-950/10" />
              <div className="relative flex max-w-[16rem] flex-col justify-center p-8 lg:p-10">
                <span className="rule" />
                <h2 className="display condensed mt-4 text-4xl">{card.title}</h2>
                <p className="mt-3 text-sm leading-relaxed text-white/85">{card.body}</p>
                {cardCounts[i] > 0 && <Icon name="arrowRight" className="mt-4 h-5 w-5 transition group-hover:translate-x-1" />}
              </div>
            </a>
          );
        })}
      </section>

      {/* Timeline (admin → Historia e klubit) */}
      {history.milestone.length > 0 && (
        <section id="kronologjia" className="scroll-mt-28 bg-paper py-14 lg:py-16">
          <div className="wrap wrap-medium">
            <h2 className="section-label">{hs.timeline}</h2>
            <p className="mt-3 text-ink/70">{hs.timelineBody}</p>
            <ol className="mt-6 divide-y divide-line border-y border-line">
              {history.milestone.map((e) => (
                <li key={e.id} className="grid gap-2 py-5 sm:grid-cols-[9rem_minmax(0,1fr)]">
                  <p className="font-display text-lg font-extrabold text-blue-600">{e.year}</p>
                  <div className="min-w-0">
                    <h3 className="font-extrabold text-strong">{e.title}</h3>
                    {e.body && <p className="mt-1 whitespace-pre-line leading-relaxed text-ink/75">{e.body}</p>}
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>
      )}

      {/* Trophies and records */}
      {(history.trophy.length > 0 || history.record.length > 0) && (
        <section className="bg-surface py-14 lg:py-16">
          <div className="wrap grid grid-cols-1 gap-12 lg:grid-cols-2">
            {([["trofete", hs.trophies, history.trophy], ["rekordet", hs.records, history.record]] as const).map(([id, title, entries]) =>
              entries.length > 0 && (
                <div key={id} id={id} className="scroll-mt-28">
                  <h2 className="section-label">{title}</h2>
                  <ul className="mt-6 space-y-4">
                    {entries.map((e) => (
                      <li key={e.id} className="border-l-4 border-blue-500 bg-paper p-5">
                        {e.year && <p className="text-xs font-bold uppercase tracking-wider text-blue-600">{e.year}</p>}
                        <h3 className="font-display mt-1 text-lg font-extrabold text-strong">{e.title}</h3>
                        {e.body && <p className="mt-2 text-sm leading-relaxed text-ink/75">{e.body}</p>}
                      </li>
                    ))}
                  </ul>
                </div>
              ),
            )}
          </div>
        </section>
      )}

      {/* Legends */}
      {history.legend.length > 0 && (
        <section id="legjendat" className="scroll-mt-28 bg-paper py-14 lg:py-16">
          <div className="wrap">
            <h2 className="section-label">{hs.legends}</h2>
            <StaggerGroup className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {history.legend.map((e) => (
                <StaggerItem key={e.id}>
                  <div className="h-full border-l-4 border-blue-500 bg-surface p-6">
                    {e.year && <p className="text-xs font-bold uppercase tracking-wider text-ink/60">{e.year}</p>}
                    <h3 className="font-display mt-1 text-lg font-extrabold text-strong">{e.title}</h3>
                    {e.body && <p className="mt-2 text-sm leading-relaxed text-ink/70">{e.body}</p>}
                  </div>
                </StaggerItem>
              ))}
            </StaggerGroup>
          </div>
        </section>
      )}

      {/* Archive photos with their descriptions */}
      {history.archive.some((e) => e.image) && (
        <section id="arkivi" className="scroll-mt-28 bg-surface py-14 lg:py-16">
          <div className="wrap">
            <h2 className="section-label">{hs.archive}</h2>
            <p className="mt-3 text-ink/70">{hs.archiveBody}</p>
            <ul className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {history.archive.filter((e) => e.image).map((e) => (
                <li key={e.id}>
                  <figure>
                    <div className="relative aspect-[4/3] overflow-hidden bg-navy-900">
                      <Image src={e.image!} alt={e.title} fill unoptimized sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 100vw" className="archive object-cover" />
                    </div>
                    <figcaption className="mt-3">
                      {e.year && <span className="text-xs font-bold uppercase tracking-wider text-blue-600">{e.year}</span>}
                      <span className="block font-bold text-strong">{e.title}</span>
                      {e.body && <span className="mt-1 block text-sm leading-relaxed text-ink/70">{e.body}</span>}
                    </figcaption>
                  </figure>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* Quote */}
      <section className="grid grid-cols-1 bg-surface lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <div className="grid grid-cols-1 items-center gap-8 px-6 py-14 sm:grid-cols-2 lg:py-16 lg:pl-[max(2.5rem,calc((100vw-1360px)/2+2.5rem))] lg:pr-12">
          <Reveal>
            <p className="eyebrow text-[0.625rem] text-strong">{h.quote.eyebrow}</p>
            <blockquote className="display condensed mt-4 text-4xl text-strong lg:text-5xl">
              “{h.quote.text[0]}
              <br />
              {h.quote.text[1]}”
            </blockquote>
            <span className="rule mt-5 w-14" />
          </Reveal>
          <Reveal>
            <p className="leading-relaxed text-ink/80">{h.quote.body}</p>
          </Reveal>
        </div>
        {quotePhoto && <MediaImage photo={quotePhoto} alt="" sizes="(min-width: 1024px) 42vw, 100vw" className="min-h-[280px]" />}
      </section>

      {/* Mission and values (proposal slide 09, "Trashëgimia sportive") */}
      <section className="bg-paper py-14 lg:py-16">
        <div className="wrap">
          <h2 className="section-label">{h.mission.title}</h2>
          <StaggerGroup className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-3">
            {h.mission.items.map((m) => (
              <StaggerItem key={m.title}>
                <div className="h-full border-l-4 border-blue-500 bg-surface p-6">
                  <h3 className="font-display text-lg font-extrabold text-strong">{m.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink/70">{m.body}</p>
                </div>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </div>
        {history.milestone.length > 0 && <p className="wrap mt-10 text-xs text-ink/55">{hs.source}</p>}
      </section>

    </>
  );
}
