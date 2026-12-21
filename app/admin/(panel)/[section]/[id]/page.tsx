import { notFound } from "next/navigation";
import { requireAdministrator, requireStaff } from "@/lib/admin/session";
import { recordId } from "@/lib/admin/form";
import { disciplineOptions, fixtureOptions, photoThumb } from "@/lib/admin/lookups";
import { detailSql, getSection, type FieldSpec, type Options } from "@/lib/admin/sections";
import { query } from "@/lib/db/pool";
import { Bilingual, Card, Check, Field, Grid, Input, Notice, PageHeader, Select, Textarea } from "@/components/admin/ui";
import { ConfirmButton, ImageInput, PhotoPicker, SubmitButton } from "@/components/admin/client";
import { loadLibrary } from "../../library";
import { saveEntry, deleteEntry } from "../actions";
import { MagazinePages } from "../../magazine";
import { Suspense } from "react";
import { FormDraft } from "@/components/admin/FormDraft";

type Search = Record<string, string | string[] | undefined>;
type Row = Record<string, string | number | boolean | string[] | null>;

async function EditorField({ spec, row, id, disciplines, coaches, fixtures }: { spec: FieldSpec; row: Row; id: number | null; disciplines: Options; coaches: Options; fixtures: Options }) {
  const { key, label, required, hint } = spec;
  const value = row[key] ?? spec.initial;
  const text = value == null ? "" : String(value);
  if (spec.pair) return <Bilingual name={key} label={label} values={{ sq: row[`${key}_sq`] as string | null, en: row[`${key}_en`] as string | null }} textarea={spec.kind === "textarea"} rows={key === "body" ? 12 : undefined} required={required} />;
  if (spec.kind === "check") return <Check name={key} label={label} defaultChecked={value === true} hint={hint} />;

  if (spec.kind === "photo" || spec.kind === "portrait" || spec.kind === "image") {
    const current = spec.kind !== "image" ? await photoThumb(row[key] as string | null) : null;
    return (
      <fieldset className="sm:col-span-2">
        <legend className="text-sm font-bold text-strong">{label}</legend>
        <div className="mt-2 space-y-3">
          {spec.kind === "photo" && (!spec.scoped || id !== null) && <PhotoPicker name={key} current={current} load={loadLibrary.bind(null, spec.scoped ? id : null)} />}
          {spec.scoped && id === null && <p className="text-sm text-ink/65">Ruajeni disiplinën për të zgjedhur një foto nga biblioteka e saj.</p>}
          {(spec.upload || spec.kind !== "photo") && <ImageInput name={spec.kind === "photo" ? `${key}_file` : key} current={spec.kind === "image" ? text : current?.thumb} contain={key === "logo_url"} label={`Ngarko ${label.toLocaleLowerCase("sq")}`} />}
          {spec.kind === "portrait" && current && <Check name="remove_portrait" label="Hiq portretin" />}
        </div>
      </fieldset>
    );
  }

  if (spec.kind === "select") {
    const options = spec.options === "disciplines" ? disciplines : spec.options === "coaches" ? coaches : spec.options === "fixtures" ? fixtures : spec.options ?? [];
    return (
      <Field label={label} hint={hint}>
        <Select name={key} defaultValue={text} required={required} options={[{ value: "", label: required ? "Zgjidhni…" : "—" }, ...options]} />
      </Field>
    );
  }

  return (
    <Field label={label} hint={hint} wide={spec.kind === "textarea"}>
      {spec.kind === "textarea" ? <Textarea name={key} defaultValue={text} required={required} /> : (
        <Input name={key} defaultValue={spec.kind === "sizes" && Array.isArray(value) ? value.join(", ") : text} required={required}
          type={spec.kind === "number" ? "number" : spec.kind === "datetime" ? "datetime-local" : spec.kind === "url" ? "url" : "text"}
          min={spec.min} max={spec.max} />
      )}
    </Field>
  );
}

export default async function EntryPage({ params, searchParams }: { params: Promise<{ section: string; id: string }>; searchParams: Promise<Search> }) {
  await requireStaff();
  const [{ section: key, id: routeId }, sp] = await Promise.all([params, searchParams]);
  const section = getSection(key);
  const id = recordId(routeId);
  if (!section || (!id && (routeId !== "i-ri" || section.inbox))) notFound();
  if (section.inbox) await requireAdministrator();
  const [rows, disciplines, coaches, fixtures, booked] = await Promise.all([
    id ? query<Row>(detailSql(section), [id]) : null,
    section.fields.some((field) => field.options === "disciplines") ? disciplineOptions() : [],
    key === "akademia" ? query<{ value: number; label: string }>(
      `SELECT p.id AS value, concat(p.full_name, ' · ', d.name_sq) AS label
       FROM people p JOIN disciplines d ON d.id = p.discipline_id
       WHERE p.role <> 'athlete' OR p.id = (SELECT coach_person_id FROM academy_programs WHERE id = $1)
       ORDER BY d.name_sq, p.full_name`, [id],
    ) : [],
    section.fields.some((field) => field.options === "fixtures")
      ? fixtureOptions(id ? (await query<{ fixture_id: number | null }>("SELECT fixture_id FROM promo_popups WHERE id = $1", [id]))[0]?.fixture_id : null)
      : [],
    key === "ndeshjet" && id ? query<{ tickets: number; bookings: number }>(
      "SELECT coalesce(sum(quantity), 0)::int AS tickets, count(*)::int AS bookings FROM ticket_bookings WHERE fixture_id = $1 AND status <> 'cancelled'", [id],
    ) : [],
  ]);
  if (id && !rows?.length) notFound();
  const row: Row = rows?.[0] ?? {};
  return (
    <>
      <PageHeader title={id ? String(row[section.name] ?? `${section.singular} #${id}`) : `Shto ${section.singular.toLocaleLowerCase("sq")}`} back={{ href: `/admin/${key}`, label: section.title }} />
      <Notice ok={sp.ok} error={sp.gabim} />
      <div className="max-w-5xl space-y-5">
        {section.inbox && (
          <Card title="Të dhënat e dërguara">
            <dl className="grid gap-4 sm:grid-cols-2">
              {section.inbox.fields.map((field) => (
                <div key={field.key} className={field.key === "message" || field.key === "notes" ? "sm:col-span-2" : undefined}>
                  <dt className="text-sm font-bold text-strong">{field.label}</dt>
                  <dd className="mt-1 whitespace-pre-wrap break-words text-sm">{String(row[field.key] ?? "—")}</dd>
                </div>
              ))}
            </dl>
          </Card>
        )}
        <Card>
          <form action={saveEntry.bind(null, key, routeId)} className="space-y-5">
            {/* Keeps what was typed if the save fails (the page reloads with ?gabim=…). */}
            <Suspense><FormDraft /></Suspense>
            <Grid>{section.fields.map((spec) => <EditorField key={spec.key} spec={spec} row={row} id={id} disciplines={disciplines} coaches={coaches} fixtures={fixtures} />)}</Grid>
            <SubmitButton>Ruaj</SubmitButton>
          </form>
        </Card>
        {key === "ndeshjet" && booked[0] && (row.tickets_enabled || booked[0].tickets > 0) && (
          <Card title="Rezervimet e biletave">
            <p className="text-sm">
              <strong>{booked[0].tickets}</strong> bileta në <strong>{booked[0].bookings}</strong> rezervime
              {row.ticket_capacity ? <> · kapaciteti {String(row.ticket_capacity)} · <strong>{Math.max(0, Number(row.ticket_capacity) - booked[0].tickets)}</strong> të lira</> : null}
            </p>
            <a className="mt-2 inline-block text-sm font-bold text-blue-600 underline" href={`/admin/rezervimet?q=${encodeURIComponent(String(row.event_name ?? row.opponent ?? ""))}`}>Shiko rezervimet</a>
          </Card>
        )}
        {key === "revista" && id && <MagazinePages id={id} />}
        {id && <form action={deleteEntry.bind(null, key, routeId)}><ConfirmButton>Fshi</ConfirmButton></form>}
      </div>
    </>
  );
}
