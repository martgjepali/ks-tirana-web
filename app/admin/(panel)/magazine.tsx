import Image from "next/image";
import { query } from "@/lib/db/pool";
import { Card, Field, Input } from "@/components/admin/ui";
import { ConfirmButton, ImageInput, MultiUpload, SubmitButton } from "@/components/admin/client";
import { PdfPages } from "@/components/admin/PdfPages";
import { clearMagazinePages, editMagazinePage, saveMagazinePdf, uploadMagazinePage } from "./magazine-actions";

export async function MagazinePages({ id }: { id: number }) {
  const [pages, [issue]] = await Promise.all([
    query<{ id: number; image_url: string }>("SELECT id, image_url FROM magazine_pages WHERE issue_id = $1 ORDER BY sort_order, id", [id]),
    query<{ pdf_url: string | null }>("SELECT pdf_url FROM magazine_issues WHERE id = $1", [id]),
  ]);
  return (
    <>
    <Card title="Si publikohet një numër i ri">
      <ol className="list-decimal space-y-1.5 pl-5 text-sm text-ink/80">
        <li><b>Faqet e shfletimit (flipbook):</b> ngarkoni PDF-në e revistës te «Krijo faqet nga PDF-ja». Çdo faqe e PDF-së bëhet automatikisht një faqe e flipbook-ut.</li>
        <li>Si alternativë, ngarkoni faqet si imazhe <b>JPG ose PNG</b>, një skedar për faqe, në rendin e duhur dhe me kopertinën si faqen e parë (vertikale, rreth 1600–2200 px lartësi, të gjitha me të njëjtën madhësi).</li>
        <li><b>Kopertina</b> (lart): imazhi i kopertinës që shfaqet në faqen Revista pranë butonit «Lexo».</li>
        <li><b>PDF për shkarkim</b> (opsionale): vizitorët mund ta shkarkojnë të plotë.</li>
        <li>Shënoni <b>Publikuar</b> dhe ruani: numri i ri shfaqet menjëherë në faqen Revista; numrat e mëparshëm mbeten në listë.</li>
      </ol>
    </Card>
    <div id="pdf">
      <Card title="PDF për shkarkim (opsionale)">
        <form action={saveMagazinePdf.bind(null, id)} className="space-y-4">
          <ImageInput name="file" accept="application/pdf" current={issue?.pdf_url} label="Ngarko PDF" />
          <Field label="Ose vendos lidhjen publike të PDF-së" hint="Lëreni bosh dhe ruani për të hequr PDF-në. Për skedarë të mëdhenj përdorni lidhjen publike.">
            <Input type="url" name="pdf_url" defaultValue={issue?.pdf_url?.startsWith("http") ? issue.pdf_url : ""} />
          </Field>
          <SubmitButton>Ruaj PDF-në</SubmitButton>
        </form>
      </Card>
    </div>
    <div id="faqet">
      <Card title={`Faqet e revistës (flipbook)${pages.length ? ` · ${pages.length} faqe` : ""}`}>
        <div className="flex flex-wrap items-start gap-4">
          <PdfPages upload={uploadMagazinePage.bind(null, id)} clear={clearMagazinePages.bind(null, id)} hasPages={pages.length > 0} />
          <MultiUpload upload={uploadMagazinePage.bind(null, id)} label="Ose ngarko faqet si JPG/PNG" maxEdge={2200} />
        </div>
        {pages.length === 0 && <p className="mt-4 text-sm text-ink/65">Nuk ka ende faqe.</p>}
        <ol className="mt-4 divide-y divide-line">
          {pages.map((page, i) => (
            <li key={page.id} className="flex flex-wrap items-center gap-2 py-3 sm:gap-3">
              <Image src={page.image_url} width={56} height={76} alt="" className="h-14 w-10 shrink-0 object-contain sm:h-[76px] sm:w-14" unoptimized />
              <span className="grow text-sm font-semibold sm:text-base">Faqja {i + 1}</span>
              <div className="flex items-center gap-1 sm:gap-2">
                {i > 0 && <form action={editMagazinePage.bind(null, id, page.id, "up")}><SubmitButton variant="ghost" icon="chevronDown" iconClassName="rotate-180" compact>Lart</SubmitButton></form>}
                {i < pages.length - 1 && <form action={editMagazinePage.bind(null, id, page.id, "down")}><SubmitButton variant="ghost" icon="chevronDown" compact>Poshtë</SubmitButton></form>}
                <form action={editMagazinePage.bind(null, id, page.id, "delete")}><ConfirmButton compact>Fshi faqen</ConfirmButton></form>
              </div>
            </li>
          ))}
        </ol>
      </Card>
    </div>
    </>
  );
}
