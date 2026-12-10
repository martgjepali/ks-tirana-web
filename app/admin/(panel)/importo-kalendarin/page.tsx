import { Suspense } from "react";
import { requireStaff } from "@/lib/admin/session";
import { disciplineOptions } from "@/lib/admin/lookups";
import { Card, Field, Grid, Input, Notice, PageHeader, Select, Textarea } from "@/components/admin/ui";
import { SubmitButton } from "@/components/admin/client";
import { FormDraft } from "@/components/admin/FormDraft";
import { importCalendar } from "./actions";

type Search = Record<string, string | string[] | undefined>;

const EXAMPLE = `20.12.2026; 18:00; KS Teuta; Pallati i Sportit "Farie Hoti"; shtëpi
27.12.2026; 17:00; KS Vllaznia; Shkodër; jashtë
10.01.2027; 18:30; BC Flamurtari`;

/** Paste a federation's official calendar to add a whole season at once. */
export default async function ImportCalendar({ searchParams }: { searchParams: Promise<Search> }) {
  await requireStaff();
  const [sp, disciplines] = await Promise.all([searchParams, disciplineOptions()]);
  return (
    <>
      <PageHeader
        title="Importo kalendarin e federatës"
        back={{ href: "/admin/ndeshjet", label: "Ndeshjet & kalendari" }}
        subtitle="Shtoni njëherësh të gjitha ndeshjet ose garat e një kalendari zyrtar."
      />
      <Notice ok={sp.ok} error={sp.gabim} />
      <div className="max-w-5xl">
        <Card>
          <form action={importCalendar} className="space-y-5">
            <Suspense><FormDraft /></Suspense>
            <Grid>
              <Field label="Disiplina">
                <Select name="discipline_id" required defaultValue="" options={[{ value: "", label: "Zgjidhni…" }, ...disciplines]} />
              </Field>
              <Field label="Lloji i aktiviteteve">
                <Select name="kind" defaultValue="match" options={[
                  { value: "match", label: "Ndeshje (kolona e tretë = kundërshtari)" },
                  { value: "event", label: "Gara pa kundërshtar (kolona e tretë = emri i garës)" },
                ]} />
              </Field>
              <Field label="Gara / kampionati" hint="P.sh. Superliga 2026–27. Vlen për të gjitha rreshtat.">
                <Input name="competition" maxLength={200} />
              </Field>
              <Field label="Vendi i paracaktuar" hint="Përdoret kur rreshti nuk ka vend.">
                <Input name="venue" maxLength={200} />
              </Field>
              <Field label="Kur rreshti nuk e thotë">
                <Select name="is_home" defaultValue="home" options={[{ value: "home", label: "Ndeshje në shtëpi" }, { value: "away", label: "Ndeshje jashtë" }]} />
              </Field>
              <Field
                wide
                label="Kalendari (një aktivitet për rresht)"
                hint={<>Kolonat: <strong>data; ora; kundërshtari ose gara; vendi; shtëpi/jashtë</strong>. Vetëm tri të parat janë të detyrueshme. Mund të ngjisni rreshta nga Excel ose nga tabela e federatës.</>}
              >
                <Textarea name="rows" required rows={12} placeholder={EXAMPLE} className="font-mono" />
              </Field>
            </Grid>
            <SubmitButton>Importo</SubmitButton>
          </form>
        </Card>
      </div>
    </>
  );
}
