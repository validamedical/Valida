import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AdminRecords } from "@/components/admin/AdminRecords";
import { SECTION_META } from "@/components/admin/sectionMeta";
import { getOpenCounts } from "@/lib/admin/dashboard";
import { ADMIN_SECTIONS, isAdminSection } from "@/lib/admin/sections";
import { requireStaff } from "@/lib/admin/staffSession";
import { createSessionClient } from "@/lib/supabase/server";

type Params = Promise<{ section: string }>;
type Search = Promise<{ status?: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { section } = await params;
  return { title: isAdminSection(section) ? ADMIN_SECTIONS[section].label : "Not found" };
}

export default async function AdminSectionPage({ params, searchParams }: { params: Params; searchParams: Search }) {
  const { section } = await params;
  if (!isAdminSection(section)) notFound();
  const staff = await requireStaff();

  const { status } = await searchParams;
  const config = ADMIN_SECTIONS[section];
  const meta = SECTION_META[section];
  const Icon = meta.icon;
  const statusFilter = status === "all" || config.statuses.some((option) => option.value === status) ? status! : "open";

  const supabase = await createSessionClient();
  let query = supabase
    .from(config.table)
    .select(section === "orders" ? "*, order_items(*)" : "*")
    .order("created_at", { ascending: false })
    .limit(100);
  if (statusFilter === "open") query = query.in("status", [...config.openStatuses]);
  else if (statusFilter !== "all") query = query.eq("status", statusFilter);
  const [{ data, error }, openCounts, { count: total }] = await Promise.all([
    query,
    getOpenCounts(),
    supabase.from(config.table).select("id", { count: "exact", head: true }),
  ]);

  const href = (value: string) => (value === "open" ? `/admin/${section}` : `/admin/${section}?status=${value}`);
  const chip = (active: boolean) =>
    `shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold ring-1 transition-colors ${active ? "bg-ocean-800 text-white ring-ocean-800" : "bg-white text-ocean-800 ring-[#c3d0dd] hover:ring-ocean-700"}`;
  const shown = data?.length ?? 0;

  return (
    <>
      <section className="rounded-[22px] border border-[#dbe7f1] bg-white p-5 shadow-[0_10px_30px_rgba(15,47,74,0.05)] sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${meta.tone}`}>
              <Icon className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h1 className="text-2xl font-semibold tracking-tight text-ocean-950">{config.label}</h1>
              <p className="mt-1 max-w-2xl text-sm leading-6 text-ink-muted">{meta.description}</p>
            </div>
          </div>
          <dl className="flex shrink-0 gap-2 text-xs font-semibold">
            <div className="rounded-full border border-ocean-200 bg-ocean-50 px-3 py-2 text-ocean-800">
              <dt className="sr-only">Open</dt>
              <dd>
                {openCounts[section]} {meta.metric}
              </dd>
            </div>
            <div className="rounded-full border border-[#c3d0dd] bg-white px-3 py-2 text-ocean-800">
              <dt className="sr-only">All time</dt>
              <dd>{total ?? 0} in total</dd>
            </div>
          </dl>
        </div>
      </section>

      <nav aria-label="Filter by status" className="-mx-4 mt-6 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0">
        <Link href={href("open")} aria-current={statusFilter === "open" ? "page" : undefined} className={chip(statusFilter === "open")}>
          Open
        </Link>
        {config.statuses.map((option) => (
          <Link key={option.value} href={href(option.value)} aria-current={statusFilter === option.value ? "page" : undefined} className={chip(statusFilter === option.value)}>
            {option.label.replace(/ \(.*\)$/, "")}
          </Link>
        ))}
        <Link href={href("all")} aria-current={statusFilter === "all" ? "page" : undefined} className={chip(statusFilter === "all")}>
          All
        </Link>
      </nav>

      {error ? (
        <p role="alert" className="mt-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          The list couldn&apos;t be loaded. Refresh the page; if it keeps happening, check the Supabase connection.
        </p>
      ) : (
        <>
          <p className="mt-4 text-sm text-ink-muted">
            {shown === 100 ? "Showing the newest 100. " : ""}Open a record to see its details and update its status.
          </p>
          <AdminRecords section={section} rows={(data ?? []) as unknown as Record<string, unknown>[]} canDelete={staff.role !== "staff"} />
        </>
      )}
    </>
  );
}
