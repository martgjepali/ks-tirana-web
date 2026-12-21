import Link from "next/link";
import { requireStaff } from "@/lib/admin/session";
import { query } from "@/lib/db/pool";
import { thumbOf } from "@/lib/admin/lookups";
import { getPageHero } from "@/lib/data/heroes";
import { HERO_POSITIONS, PAGE_HEROES } from "@/lib/heroes";
import { Badge, Card, Field, Notice, PageHeader, Select } from "@/components/admin/ui";
import { ConfirmButton, ImageInput, PhotoPicker, SubmitButton } from "@/components/admin/client";
import { Icon } from "@/components/Icons";
import { loadLibrary } from "../library";
import { resetHero, saveHero } from "./actions";

type Search = Record<string, string | string[] | undefined>;

const SHORTCUTS = [
  { href: "/admin/slideshow", label: "Slideshow i faqes kryesore", body: "5 slide-t në krye të faqes kryesore: fotot, titujt dhe butonat." },
  { href: "/admin/fotot-historike", label: "Fotot historike", body: "Fotot e Historisë Bardheblu ndër vite (faqja Historia dhe faqja kryesore)." },
  { href: "/admin/disiplinat", label: "Fotot e disiplinave", body: "Fotoja e kopertinës së çdo disipline (faqja e disiplinës dhe pllakat)." },
  { href: "/admin/cilesimet", label: "Imazhi panoramik i Disiplinave", body: "Imazhi multisport që shfaqet i plotë, pa u prerë, në faqen Disiplinat." },
];

/** /admin → Fotot kryesore: the main photo of every page, in one place. */
export default async function PageHeroesPage({ searchParams }: { searchParams: Promise<Search> }) {
  await requireStaff();
  const sp = await searchParams;
  const rows = await query<{ page: string; photo_id: string; position: string; storage_key: string }>(
    `SELECT h.page, h.photo_id, h.position, ph.storage_key FROM page_heroes h JOIN photos ph ON ph.id = h.photo_id`,
  ).catch(() => []);
  const chosen = new Map(rows.map((r) => [r.page, r]));
  // Preview of the automatic photo for pages without a chosen one.
  const automatic = new Map(await Promise.all(
    PAGE_HEROES.filter((h) => !chosen.has(h.key)).map(async (h) => [h.key, (await getPageHero("sq", h.key)).photo?.src ?? null] as const),
  ));
  const groups = [
    { title: "Fotot kryesore të faqeve", items: PAGE_HEROES.filter((h) => h.group === "page") },
    { title: "Fotot e seksioneve brenda faqeve", items: PAGE_HEROES.filter((h) => h.group === "section") },
  ];

  return (
    <>
      <PageHeader
        title="Fotot hyrëse të faqeve"
        subtitle="Ndryshoni foton në krye të çdo faqeje. Pa një foto të zgjedhur, faqja përdor automatikisht një foto nga disiplinat."
      />
      <Notice ok={sp.ok} error={sp.gabim} />
      <div className="max-w-6xl space-y-6">
        <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {SHORTCUTS.map((s) => (
            <li key={s.href}>
              <Link href={s.href} className="flex h-full flex-col gap-1 border border-line bg-white p-4 hover:border-blue-500">
                <span className="flex items-center justify-between gap-2 font-bold text-strong">{s.label}<Icon name="arrowRight" className="h-4 w-4 text-blue-500" /></span>
                <span className="text-sm text-ink/65">{s.body}</span>
              </Link>
            </li>
          ))}
        </ul>

        {groups.map((group) => (
          <section key={group.title} className="space-y-4">
            <h2 className="text-xl font-extrabold text-strong">{group.title}</h2>
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              {group.items.map((h) => {
                const current = chosen.get(h.key);
                const preview = current ? thumbOf(current.storage_key, "md") : automatic.get(h.key);
                return (
                  <div id={h.key} key={h.key} className="scroll-mt-24">
                    <Card
                      title={h.label}
                      aside={<Badge tone={current ? "green" : "gray"}>{current ? "E zgjedhur" : "Automatike"}</Badge>}
                    >
                      <div className="relative aspect-[16/7] overflow-hidden rounded-sm bg-surface">
                        {preview ? (
                          // eslint-disable-next-line @next/next/no-img-element -- stored photo preview
                          <img src={preview} alt="" className="h-full w-full object-cover" style={{ objectPosition: HERO_POSITIONS.find((p) => p.value === current?.position)?.css ?? "center 35%" }} />
                        ) : (
                          <span className="flex h-full items-center justify-center text-sm text-ink/50">Pa foto</span>
                        )}
                      </div>
                      <p className="mt-2 text-xs text-ink/60">
                        Faqja: <a href={`/sq${h.path === "/" ? "" : h.path}`} target="_blank" rel="noreferrer" className="font-semibold text-blue-600 underline">{h.path}</a>
                      </p>
                      <form action={saveHero.bind(null, h.key)} className="mt-4 space-y-4">
                        <PhotoPicker
                          name="photo_id"
                          current={current ? { id: current.photo_id, thumb: thumbOf(current.storage_key) } : null}
                          load={loadLibrary.bind(null, null)}
                        />
                        <ImageInput name="file" label="Ose ngarkoni një foto të re" />
                        <Field label="Pjesa e fotos që duket" hint="Për fotot ku fytyrat janë lart, zgjidhni «Lart».">
                          <Select name="position" defaultValue={current?.position ?? "center"} options={HERO_POSITIONS.map((p) => ({ value: p.value, label: p.label }))} />
                        </Field>
                        <SubmitButton icon="check">Ruaj foton</SubmitButton>
                      </form>
                      {current && (
                        <form action={resetHero.bind(null, h.key)} className="mt-3">
                          <ConfirmButton icon="arrowLeft" question="Të rikthehet fotoja automatike për këtë faqe?">Rikthe foton automatike</ConfirmButton>
                        </form>
                      )}
                    </Card>
                  </div>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </>
  );
}
