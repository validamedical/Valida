import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowUpRight, ClipboardList, Inbox, Star, TriangleAlert, UserPlus, Users } from "lucide-react";
import { SECTION_META } from "@/components/admin/sectionMeta";
import { getDashboard, SECTIONS } from "@/lib/admin/dashboard";
import { ADMIN_SECTIONS, isAdminSection, statusLabel } from "@/lib/admin/sections";
import { requireStaff } from "@/lib/admin/staffSession";
import { formatKsh } from "@/lib/orders/orderPricing";

export const metadata: Metadata = { title: "Dashboard" };

type Search = Promise<{ tab?: string; status?: string }>;

const today = new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "Africa/Nairobi" });
const shortWhen = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Africa/Nairobi" });
const compact = new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 });
const kshCompact = (value: number) => (value >= 100_000 ? `KSh ${compact.format(value)}` : formatKsh(value));

const card = "rounded-[22px] border border-[#dbe7f1] bg-white shadow-[0_8px_24px_rgba(15,47,74,0.05)]";

function StatTile({ label, value, note, icon: Icon, href }: { label: string; value: string; note: string; icon: typeof Star; href?: string }) {
  const body = (
    <>
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm font-medium text-ink-muted">{label}</p>
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-ocean-50 text-ocean-700 ring-1 ring-ocean-100">
          <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
        </span>
      </div>
      <p className="mt-3 text-2xl font-semibold tracking-tight text-ocean-950 sm:text-3xl">{value}</p>
      <p className="mt-1 text-xs leading-5 text-ink-muted">{note}</p>
    </>
  );
  return href ? (
    <Link href={href} className={`${card} block p-5 transition hover:border-ocean-300`}>
      {body}
    </Link>
  ) : (
    <div className={`${card} p-5`}>{body}</div>
  );
}

export default async function AdminDashboardPage({ searchParams }: { searchParams: Search }) {
  // Older links (and notification emails) point at /admin?tab=orders. Send them to the section's own page.
  const params = await searchParams;
  if (isAdminSection(params.tab)) redirect(`/admin/${params.tab}${params.status ? `?status=${encodeURIComponent(params.status)}` : ""}`);

  const staff = await requireStaff();
  const data = await getDashboard();
  const totalOpen = SECTIONS.reduce((sum, section) => sum + data.open[section], 0);
  const isSuper = staff.role === "superadmin";

  return (
    <>
      <section className={`${card} p-5 sm:p-6`}>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-ocean-950 sm:text-3xl">
              Dashboard <span className="font-display font-normal italic text-ocean-700">overview</span>
            </h1>
            <p className="mt-1.5 text-sm text-ink-muted">{today.format(new Date())} · Nairobi</p>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
            <span className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-2 text-emerald-700">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" aria-hidden="true" />
              Live data
            </span>
            <span className="rounded-full border border-ocean-200 bg-ocean-50 px-3 py-2 text-ocean-800">
              {totalOpen} open {totalOpen === 1 ? "record" : "records"}
            </span>
          </div>
        </div>
      </section>

      <section className="mt-5 grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4" aria-label="Key figures">
        <StatTile label="Open work" value={compact.format(totalOpen)} note="Across orders, enquiries, referrals and reviews" icon={Inbox} />
        <StatTile
          label="Orders this month"
          value={kshCompact(data.ordersThisMonth.value)}
          note={`${data.ordersThisMonth.count} ${data.ordersThisMonth.count === 1 ? "order" : "orders"}, estimated value, excluding cancelled`}
          icon={ClipboardList}
          href="/admin/orders?status=all"
        />
        <StatTile
          label="Urgent referrals"
          value={String(data.urgentReferrals)}
          note={data.urgentReferrals ? "Open and marked urgent: contact first" : "None waiting right now"}
          icon={TriangleAlert}
          href="/admin/referrals"
        />
        <StatTile
          label="Website rating"
          value={data.rating.average ? data.rating.average.toFixed(1) : "–"}
          note={data.rating.count ? `Average of ${data.rating.count} approved ${data.rating.count === 1 ? "review" : "reviews"}` : "No approved website reviews yet"}
          icon={Star}
          href="/admin/reviews?status=approved"
        />
      </section>

      <section className="mt-8" aria-labelledby="sections-heading">
        <h2 id="sections-heading" className="text-lg font-semibold text-ocean-950">
          Sections
        </h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-4">
          {SECTIONS.map((section) => {
            const meta = SECTION_META[section];
            const Icon = meta.icon;
            return (
              <Link key={section} href={`/admin/${section}`} className={`${card} group overflow-hidden transition hover:-translate-y-0.5 hover:border-ocean-300 hover:shadow-[0_14px_34px_rgba(15,47,74,0.1)]`}>
                <div className={`flex items-center justify-between p-4 ${meta.tone}`}>
                  <span className="flex items-center gap-3">
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/90 shadow-sm">
                      <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
                    </span>
                    <span className="text-base font-semibold text-ocean-950">{ADMIN_SECTIONS[section].label}</span>
                  </span>
                  <ArrowUpRight className="h-4 w-4 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
                </div>
                <dl className="grid grid-cols-3 divide-x divide-[#e6edf4] px-1 py-4 text-center">
                  <div>
                    <dt className="text-[11px] text-ink-muted">Open</dt>
                    <dd className="mt-0.5 text-xl font-semibold text-ocean-950">{data.open[section]}</dd>
                  </div>
                  <div>
                    <dt className="text-[11px] text-ink-muted">This week</dt>
                    <dd className="mt-0.5 text-xl font-semibold text-ocean-950">{data.newThisWeek[section]}</dd>
                  </div>
                  <div>
                    <dt className="text-[11px] text-ink-muted">All time</dt>
                    <dd className="mt-0.5 text-xl font-semibold text-ocean-950">{data.total[section]}</dd>
                  </div>
                </dl>
              </Link>
            );
          })}
        </div>
      </section>

      <div className="mt-8 grid gap-5 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <section className={`${card} p-5 sm:p-6`} aria-labelledby="recent-heading">
          <h2 id="recent-heading" className="text-lg font-semibold text-ocean-950">
            Latest activity
          </h2>
          <p className="mt-1 text-sm text-ink-muted">The newest submissions from the website, across every section.</p>
          {data.recent.length ? (
            <ul className="mt-4 divide-y divide-[#e6edf4]">
              {data.recent.map((item) => {
                const Icon = SECTION_META[item.section].icon;
                return (
                  <li key={`${item.section}-${item.id}`}>
                    <Link href={`/admin/${item.section}?status=all`} className="-mx-2 flex items-center gap-3 rounded-xl px-2 py-3 transition hover:bg-ocean-50/70">
                      <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${SECTION_META[item.section].tone}`}>
                        <Icon className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-semibold text-ocean-950">{item.title}</span>
                        <span className="block truncate text-xs text-ink-muted">
                          {ADMIN_SECTIONS[item.section].label} · {item.detail}
                        </span>
                      </span>
                      <span className="hidden shrink-0 text-right sm:block">
                        <span className="block text-xs font-semibold text-ocean-800">{statusLabel(item.section, item.status).replace(/ \(.*\)$/, "")}</span>
                        <span className="block text-[11px] text-ink-muted">{shortWhen.format(new Date(item.createdAt))}</span>
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="mt-4 rounded-xl bg-ocean-50/70 px-4 py-6 text-center text-sm text-ink-muted">Nothing yet. New orders, enquiries, referrals and reviews will show here.</p>
          )}
        </section>

        <section className={`${card} p-5 sm:p-6`} aria-labelledby="team-heading">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-ocean-50 text-ocean-700 ring-1 ring-ocean-100">
              <Users className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h2 id="team-heading" className="text-lg font-semibold text-ocean-950">
                Admin team
              </h2>
              <p className="text-sm text-ink-muted">
                {data.team.active} with access{data.team.revoked ? ` · ${data.team.revoked} revoked` : ""}
              </p>
            </div>
          </div>
          <p className="mt-4 text-sm leading-6 text-ink-muted">
            {isSuper
              ? "You're the super admin. Invite admins, reset passwords and manage access from your account settings."
              : "Your password and account details are in Account. The super admin manages who has access."}
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            {isSuper ? (
              <Link href="/admin/account#team" className="glass-blue-button inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold">
                <UserPlus className="h-4 w-4" aria-hidden="true" />
                Manage team
              </Link>
            ) : null}
            <Link href="/admin/account" className="inline-flex items-center rounded-full border border-[#c3d0dd] bg-white px-4 py-2.5 text-sm font-semibold text-ocean-800 transition hover:border-ocean-700">
              Account settings
            </Link>
          </div>
        </section>
      </div>
    </>
  );
}
