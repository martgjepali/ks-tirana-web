import Image from "next/image";
import type { AcademyStaffMember } from "@/lib/data/club";
import { Icon } from "./Icons";

/** One Academy coach / staff member, styled like the coach cards on the Academy page. */
export function AcademyStaffCard({ member, sizes, showBio = false }: { member: AcademyStaffMember; sizes: string; showBio?: boolean }) {
  return (
    <article>
      <div className="relative aspect-[16/11] overflow-hidden bg-[#eef3fa] [:root[data-theme=dark]_&]:bg-surface">
        {member.photo ? (
          <Image src={member.photo} alt="" fill unoptimized sizes={sizes} className="object-cover" style={{ objectPosition: "center 20%" }} />
        ) : (
          <div className="flex h-full items-center justify-center">
            <Icon name="users" className="h-10 w-10 text-navy-700/25" />
          </div>
        )}
      </div>
      {member.discipline && <p className="mt-2 text-xs text-ink/60">{member.discipline.name}</p>}
      <h3 className={`font-bold text-strong ${member.discipline ? "" : "mt-2"}`}>{member.fullName}</h3>
      {member.role && <p className="text-xs text-ink/60">{member.role}</p>}
      {showBio && member.bio && <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-ink/75">{member.bio}</p>}
    </article>
  );
}
