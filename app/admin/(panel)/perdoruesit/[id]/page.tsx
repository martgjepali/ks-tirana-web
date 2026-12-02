import { notFound, redirect } from "next/navigation";
import { requireAdministrator } from "@/lib/admin/session";
import { query } from "@/lib/db/pool";
import { Card, Field, Notice, PageHeader, Select } from "@/components/admin/ui";
import { ConfirmButton, SubmitButton } from "@/components/admin/client";
import { changeStaffRole, createStaff, deleteStaff, resetStaff } from "../actions";
import { PasswordForm } from "../password-form";

type Search = Record<string, string | string[] | undefined>;

export default async function StaffEditor({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<Search> }) {
  const current = await requireAdministrator();
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  if (id === current.id) redirect("/admin/perdoruesit/une");
  const isNew = id === "i-ri";
  const [staff] = isNew ? [] : await query<{ name: string; email: string; staff_role: string }>('SELECT name, email, staff_role FROM "user" WHERE id = $1', [id]);
  if (!isNew && !staff) notFound();
  return (
    <>
      <PageHeader title={staff?.name ?? "Shto përdorues"} subtitle={staff?.email} back={{ href: "/admin/perdoruesit", label: "Përdoruesit" }} />
      <Notice ok={sp.ok} error={sp.gabim} />
      <div className="max-w-3xl space-y-5">
        <Card title={staff ? "Fjalëkalimi" : undefined}>
          <PasswordForm action={staff ? resetStaff.bind(null, id) : createStaff} reset={!!staff} />
        </Card>
        {staff && <Card title="Roli"><form action={changeStaffRole.bind(null, id)} className="space-y-4">
          <Field label="Qasja në panel">
            <Select name="staff_role" defaultValue={staff.staff_role} options={[{ value: "editor", label: "Redaktor" }, { value: "administrator", label: "Administrator" }]} />
          </Field>
          <SubmitButton>Ruaj rolin</SubmitButton>
        </form></Card>}
        {staff && <form action={deleteStaff.bind(null, id)}><ConfirmButton>Fshi përdoruesin</ConfirmButton></form>}
      </div>
    </>
  );
}
