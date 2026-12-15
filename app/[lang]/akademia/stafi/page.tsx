import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getDictionary, hasLocale } from "../../dictionaries";
import { getAcademyStaff } from "@/lib/data/club";
import { AcademyStaffCard } from "@/components/AcademyStaffCard";
import { Breadcrumb } from "@/components/Breadcrumb";
import { Icon } from "@/components/Icons";
import { Reveal, StaggerGroup, StaggerItem } from "@/components/motion/Reveal";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata({ params }: PageProps<"/[lang]/akademia/stafi">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const s = (await getDictionary(lang)).academy.staff;
  return pageMetadata(lang, "/akademia/stafi", `${s.title} · KS Tirana`, s.body);
}

/** "Njihuni me stafin": every published Academy coach and staff member (admin → Stafi i Akademisë). */
export default async function AcademyStaffPage({ params }: PageProps<"/[lang]/akademia/stafi">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const [dict, staff] = await Promise.all([getDictionary(lang), getAcademyStaff(lang)]);
  const s = dict.academy.staff;

  return (
    <>
      <section className="stripes bg-navy-900 text-white">
        <div className="wrap py-12 lg:py-16">
          <Breadcrumb tone="light" items={[{ label: dict.nav.academy, href: `/${lang}/akademia` }, { label: s.title }]} />
          <Reveal>
            <p className="eyebrow mt-6 text-white/85">{s.eyebrow}</p>
            <h1 className="display mt-3 text-4xl [overflow-wrap:anywhere] sm:text-6xl">{s.title}</h1>
            <p className="mt-4 max-w-xl text-white/90">{s.body}</p>
          </Reveal>
        </div>
      </section>

      <section className="bg-paper py-10 lg:py-12">
        <div className="wrap">
          {staff.length > 0 ? (
            <StaggerGroup className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-4">
              {staff.map((m) => (
                <StaggerItem key={m.id}>
                  <div id={`stafi-${m.id}`} className="scroll-mt-28">
                    <AcademyStaffCard member={m} sizes="(min-width: 1024px) 22vw, (min-width: 640px) 30vw, 45vw" showBio />
                  </div>
                </StaggerItem>
              ))}
            </StaggerGroup>
          ) : (
            <p className="bg-surface px-6 py-10 text-center text-ink/60">{s.empty}</p>
          )}
          <div className="mt-10 flex flex-wrap gap-3 border-t border-line pt-8">
            <Link href={`/${lang}/akademia/apliko`} className="btn btn-primary">
              {s.apply}
              <Icon name="arrowRight" className="h-4 w-4" />
            </Link>
            <Link href={`/${lang}/akademia`} className="btn btn-ghost">
              {s.back}
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
