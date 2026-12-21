"use server";

import { requireStaff } from "@/lib/admin/session";
import { AdminError, messageFor, opt, run, webUrl } from "@/lib/admin/form";
import { removeUpload, saveImage, savePdf, withUploads } from "@/lib/admin/uploads";
import { transaction } from "@/lib/db/pool";

export async function saveMagazinePdf(issueId: number, form: FormData) {
  await requireStaff();
  await run(`/admin/revista/${issueId}#pdf`, async () => {
    const replaced = await withUploads(async (client, undo) => {
      const { rows: [issue] } = await client.query<{ pdf_url: string | null }>("SELECT pdf_url FROM magazine_issues WHERE id = $1 FOR UPDATE", [issueId]);
      if (!issue) throw new AdminError("Ky numër i revistës nuk ekziston më.");
      const upload = await savePdf(form.get("file"));
      if (upload) undo(() => removeUpload(upload));
      const url = upload ?? webUrl(opt(form, "pdf_url"), "Lidhja e PDF-së");
      await client.query("UPDATE magazine_issues SET pdf_url = $2 WHERE id = $1", [issueId, url]);
      return url === issue.pdf_url ? null : issue.pdf_url;
    });
    await removeUpload(replaced);
  });
}

export async function uploadMagazinePage(issueId: number, form: FormData) {
  await requireStaff();
  try {
    await withUploads(async (client, undo) => {
      const issue = await client.query("SELECT 1 FROM magazine_issues WHERE id = $1 FOR UPDATE", [issueId]);
      if (!issue.rowCount) throw new AdminError("Ky numër i revistës nuk ekziston më.");
      const url = await saveImage(form.get("file"), 2200);
      if (!url) throw new AdminError("Zgjidhni një imazh.");
      undo(() => removeUpload(url));
      await client.query(
        `INSERT INTO magazine_pages (issue_id, image_url, sort_order)
         SELECT $1, $2, coalesce(max(sort_order), 0) + 1 FROM magazine_pages WHERE issue_id = $1`,
        [issueId, url],
      );
    });
    return {};
  } catch (error) {
    return { error: messageFor(error) };
  }
}

export async function editMagazinePage(issueId: number, pageId: number, action: "up" | "down" | "delete") {
  await requireStaff();
  await run(`/admin/revista/${issueId}#faqet`, async () => {
    const deletedUrl = await transaction(async (client) => {
      await client.query("SELECT id FROM magazine_issues WHERE id = $1 FOR UPDATE", [issueId]);
      const { rows } = await client.query<{ id: number }>("SELECT id FROM magazine_pages WHERE issue_id = $1 ORDER BY sort_order, id", [issueId]);
      const index = rows.findIndex((page) => page.id === pageId);
      if (index < 0) throw new AdminError("Faqja nuk ekziston më.");
      if (action === "delete") {
        const { rows: [deleted] } = await client.query<{ image_url: string }>("DELETE FROM magazine_pages WHERE issue_id = $1 AND id = $2 RETURNING image_url", [issueId, pageId]);
        return deleted.image_url;
      }
      const target = index + (action === "up" ? -1 : 1);
      if (target < 0 || target >= rows.length) return null;
      [rows[index], rows[target]] = [rows[target], rows[index]];
      await client.query(
        `UPDATE magazine_pages p SET sort_order = ordered.position
         FROM unnest($2::int[]) WITH ORDINALITY AS ordered(id, position)
         WHERE p.issue_id = $1 AND p.id = ordered.id`,
        [issueId, rows.map((page) => page.id)],
      );
      return null;
    });
    if (deletedUrl) await removeUpload(deletedUrl);
  });
}

/** Removes every page of an issue (before its pages are made again from a new PDF). */
export async function clearMagazinePages(issueId: number) {
  await requireStaff();
  try {
    const urls = await transaction(async (client) => {
      await client.query("SELECT id FROM magazine_issues WHERE id = $1 FOR UPDATE", [issueId]);
      const { rows } = await client.query<{ image_url: string }>("DELETE FROM magazine_pages WHERE issue_id = $1 RETURNING image_url", [issueId]);
      return rows.map((r) => r.image_url);
    });
    await Promise.all(urls.map(removeUpload));
    return {};
  } catch (error) {
    return { error: messageFor(error) };
  }
}
