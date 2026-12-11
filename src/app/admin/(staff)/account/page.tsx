import type { Metadata } from "next";
import { KeyRound, ShieldCheck, Users } from "lucide-react";
import { AdminPasswordForm } from "@/components/admin/AdminPasswordForm";
import { AdminProfileForm } from "@/components/admin/AdminProfileForm";
import { AdminProfilePhoto } from "@/components/admin/AdminProfilePhoto";
import { AdminUsernameForm } from "@/components/admin/AdminUsernameForm";
import { AdminMemberActions, InviteAdminForm } from "@/components/admin/AdminTeamControls";
import { StaffAvatar } from "@/components/admin/StaffAvatar";
import { requireStaff, roleLabel } from "@/lib/admin/staffSession";
import { listTeam } from "@/lib/admin/teamData";

export const metadata: Metadata = { title: "Account" };

const when = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "Africa/Nairobi" });
const card = "rounded-[22px] border border-[#dbe7f1] bg-white p-5 shadow-[0_8px_24px_rgba(15,47,74,0.05)] sm:p-6";
const badge = "rounded-full px-2 py-0.5 text-[11px] font-semibold ring-1";

export default async function AdminAccountPage() {
  const staff = await requireStaff({ allowPasswordSetup: true });
  const isSuper = staff.role === "superadmin";
  const team = staff.mustChangePassword ? [] : await listTeam();

  return (
    <>
      <section className={card}>
        <h1 className="text-2xl font-semibold tracking-tight text-ocean-950 sm:text-3xl">
          Account <span className="font-display font-normal italic text-ocean-700">settings</span>
        </h1>
        <p className="mt-1.5 text-sm text-ink-muted">Your profile and password{isSuper ? ", and the admin team" : ""}.</p>
      </section>

      {staff.mustChangePassword ? (
        <section role="status" className="mt-5 flex items-start gap-3 rounded-[22px] border border-amber-200 bg-amber-50 p-5 text-amber-900">
          <KeyRound className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
          <div>
            <h2 className="font-semibold">Choose your own password to finish setting up</h2>
            <p className="mt-1 text-sm leading-6">
              You signed in with a temporary password. Enter it as your current password below, then choose a new one. The rest of the admin opens once that&apos;s done.
            </p>
          </div>
        </section>
      ) : null}

      <div className="mt-5 grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:items-start">
        <section className={card} aria-labelledby="profile-heading">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-ocean-50 text-ocean-700 ring-1 ring-ocean-100">
              <ShieldCheck className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h2 id="profile-heading" className="text-lg font-semibold text-ocean-950">
                Your profile
              </h2>
              <p className="text-sm text-ink-muted">
                <span className="font-mono">{staff.username ?? "–"}</span> · {roleLabel(staff.role)}
              </p>
            </div>
          </div>
          <div className="mt-5">
            <AdminProfilePhoto name={staff.fullName} url={staff.avatarUrl} />
          </div>
          <AdminProfileForm fullName={staff.fullName} email={staff.contactEmail} title={staff.title} />
          {staff.mustChangePassword ? null : <AdminUsernameForm username={staff.username} />}
        </section>

        <section aria-label="Change password">
          <AdminPasswordForm />
        </section>
      </div>

      {staff.mustChangePassword ? null : (
        <section id="team" className={`${card} mt-5 scroll-mt-24`} aria-labelledby="team-heading">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-ocean-50 text-ocean-700 ring-1 ring-ocean-100">
                <Users className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h2 id="team-heading" className="text-lg font-semibold text-ocean-950">
                  Admin team
                </h2>
                <p className="text-sm text-ink-muted">
                  {isSuper ? "Invite standard admins by email, and revoke, restore or delete their access." : "Everyone who can sign in to this admin area. The super admin manages access."}
                </p>
              </div>
            </div>
            {isSuper ? <InviteAdminForm /> : null}
          </div>

          <ul className="mt-5 divide-y divide-[#e6edf4] border-t border-[#e6edf4]">
            {team.map((member) => {
              const isMe = member.userId === staff.userId;
              const manageable = isSuper && !isMe && member.role !== "superadmin";
              return (
                <li key={member.userId} className="flex flex-col gap-3 py-4 md:flex-row md:items-start md:justify-between">
                  <div className="flex min-w-0 items-start gap-3">
                    <StaffAvatar name={member.fullName} url={member.avatarUrl} size={40} muted={!member.active} />
                    <div className="min-w-0">
                      <p className="flex flex-wrap items-center gap-2">
                        <span className="font-semibold text-ocean-950">{member.fullName}</span>
                        {isMe ? <span className="text-xs text-ink-muted">(you)</span> : null}
                        <span className={`${badge} ${member.role === "superadmin" ? "bg-ocean-800 text-white ring-ocean-800" : "bg-ocean-50 text-ocean-800 ring-ocean-200"}`}>{roleLabel(member.role)}</span>
                        {member.active ? null : <span className={`${badge} bg-amber-50 text-amber-800 ring-amber-200`}>Access revoked</span>}
                        {member.active && member.mustChangePassword ? <span className={`${badge} bg-slate-50 text-slate-600 ring-slate-200`}>Invite pending</span> : null}
                      </p>
                      <p className="mt-0.5 break-words text-xs leading-5 text-ink-muted">
                        <span className="font-mono">{member.username ?? "no username"}</span>
                        {isSuper && member.email ? ` · ${member.email}` : ""} · added {when.format(new Date(member.createdAt))}
                        {member.lastSignInAt ? ` · last signed in ${when.format(new Date(member.lastSignInAt))}` : " · not signed in yet"}
                        {member.revokedAt ? ` · revoked ${when.format(new Date(member.revokedAt))}` : ""}
                      </p>
                    </div>
                  </div>
                  {manageable ? (
                    <div className="md:max-w-[26rem] md:shrink-0">
                      <AdminMemberActions userId={member.userId} name={member.fullName} active={member.active} hasEmail={Boolean(member.email)} />
                    </div>
                  ) : null}
                </li>
              );
            })}
          </ul>
          {isSuper && team.length <= 1 ? <p className="mt-2 text-sm text-ink-muted">No other admins yet. Use Invite admin to add one.</p> : null}
        </section>
      )}
    </>
  );
}
