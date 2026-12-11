import type { Metadata } from "next";
import Link from "next/link";
import { BookOpenText, FileText, Plus, Search } from "lucide-react";
import { requireStaff } from "@/lib/admin/staffSession";
import { createPublication } from "@/lib/publications/actions";
import { formatDate, formatDateTime, STATE_LABEL, topicShort } from "@/lib/publications/options";
import { listAdminPublications, type AdminPublicationRow } from "@/lib/publications/publicationData";

export const metadata: Metadata = { title: "Publications" };

type Search = Promise<{ state?: string; q?: string; error?: string; deleted?: string }>;

const FILTERS = [
  { value: "all", label: "All" },
  { value: "draft", label: "Drafts" },
  { value: "scheduled", label: "Scheduled" },
  { value: "published", label: "Published" },
  { value: "archived", label: "Archived" },
] as const;

const STATE_TONE = {
  draft: "bg-[#eef2f6] text-[#475467] ring-[#d0d8e2]",
  scheduled: "bg-[#fff6e6] text-[#a15c07] ring-[#f6d8a8]",
  published: "bg-[#e8f7ef] text-[#157347] ring-[#bfe5cf]",
  archived: "bg-[#f2f0f7] text-[#5b5675] ring-[#dcd7ea]",
} as const;

function when(row: AdminPublicationRow) {
  if (row.state === "scheduled" && row.rawPublishedAt) return `Goes live ${formatDateTime(row.rawPublishedAt)}`;
  if (row.state === "published" && row.rawPublishedAt) return `Published ${formatDate(row.rawPublishedAt)}`;
  return `Edited ${formatDateTime(row.updatedAt)}`;
}

export default async function AdminPublicationsPage({ searchParams }: { searchParams: Search }) {
  await requireStaff();
  const { state = "all", q = "", error, deleted } = await searchParams;
  const filter = FILTERS.some((option) => option.value === state) ? state : "all";

  let rows: AdminPublicationRow[] = [];
  let loadFailed = false;
  try {
    rows = await listAdminPublications();
  } catch (problem) {
    console.error("Admin publications not loaded", problem);
    loadFailed = true;
  }

  const counts = Object.fromEntries(FILTERS.map(({ value }) => [value, value === "all" ? rows.length : rows.filter((row) => row.state === value).length]));
  const term = q.trim().toLowerCase().slice(0, 80);
  const shown = rows.filter((row) => (filter === "all" || row.state === filter) && (!term || `${row.title} ${row.summary}`.toLowerCase().includes(term)));
  const href = (value: string) => {
    const params = new URLSearchParams();
    if (value !== "all") params.set("state", value);
    if (term) params.set("q", term);
    const query = params.toString();
    return query ? `/admin/publications?${query}` : "/admin/publications";
  };
  const chip = (active: boolean) =>
    `shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold ring-1 transition-colors ${active ? "bg-ocean-800 text-white ring-ocean-800" : "bg-white text-ocean-800 ring-[#c3d0dd] hover:ring-ocean-700"}`;

  return (
    <>
      <section className="rounded-[22px] border border-[#dbe7f1] bg-white p-5 shadow-[0_10px_30px_rgba(15,47,74,0.05)] sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#eaf7f0] text-[#1f7a4d]">
              <BookOpenText className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h1 className="text-2xl font-semibold tracking-tight text-ocean-950">Publications</h1>
              <p className="mt-1 max-w-2xl text-sm leading-6 text-ink-muted">
                Educational articles for patients, families and clinicians. Write a draft, preview it, then publish now or schedule it. Published articles appear at{" "}
                <Link href="/publications" target="_blank" className="font-semibold text-ocean-800 underline-offset-2 hover:underline">
                  /publications
                </Link>
                .
              </p>
            </div>
          </div>
          <form action={createPublication} className="shrink-0">
            <button type="submit" className="glass-blue-button inline-flex items-center gap-2 rounded-full px-5 py-3 text-sm font-semibold">
              <Plus className="h-4 w-4" aria-hidden="true" />
              New publication
            </button>
          </form>
        </div>
      </section>

      {error === "create" ? (
        <p role="alert" className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          A new publication couldn&apos;t be started. Try again in a moment.
        </p>
      ) : null}
      {deleted ? (
        <p role="status" className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          The publication was deleted.
        </p>
      ) : null}

      <div className="mt-6 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <nav aria-label="Filter publications" className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0">
          {FILTERS.map((option) => (
            <Link key={option.value} href={href(option.value)} aria-current={filter === option.value ? "page" : undefined} className={chip(filter === option.value)}>
              {option.label} <span className="opacity-70">{counts[option.value]}</span>
            </Link>
          ))}
        </nav>
        <form role="search" action="/admin/publications" className="relative w-full lg:w-72">
          {filter !== "all" ? <input type="hidden" name="state" value={filter} /> : null}
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" aria-hidden="true" />
          <input name="q" type="search" defaultValue={term} placeholder="Search titles" aria-label="Search publications" className="h-10 w-full rounded-full border border-[#c3d0dd] bg-white pl-10 pr-4 text-sm text-ocean-950 outline-none focus:border-ocean-700 focus:ring-4 focus:ring-ocean-100" />
        </form>
      </div>

      {loadFailed ? (
        <p role="alert" className="mt-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          The list couldn&apos;t be loaded. Refresh the page; if it keeps happening, check the Supabase connection.
        </p>
      ) : shown.length ? (
        <ul className="mt-5 grid gap-3" data-publication-list>
          {shown.map((row) => (
            <li key={row.id}>
              <Link href={`/admin/publications/${row.id}`} className="group flex items-center gap-4 rounded-[18px] border border-[#dbe7f1] bg-white p-3 shadow-[0_6px_18px_rgba(15,47,74,0.04)] transition hover:border-ocean-300 hover:shadow-[0_10px_26px_rgba(15,47,74,0.08)] sm:p-4">
                <span className="relative hidden aspect-video w-32 shrink-0 overflow-hidden rounded-xl bg-gradient-to-br from-[#1d5b97] to-[#0f2f4a] sm:block">
                  {row.coverUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element -- small admin thumbnail
                    <img src={row.coverUrl} alt="" className="h-full w-full object-cover" />
                  ) : (
                    <FileText className="absolute left-1/2 top-1/2 h-6 w-6 -translate-x-1/2 -translate-y-1/2 text-white/60" aria-hidden="true" />
                  )}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-center gap-2">
                    <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ring-1 ${STATE_TONE[row.state]}`}>{STATE_LABEL[row.state]}</span>
                    <span className="text-xs font-semibold text-ocean-700">{topicShort(row.topic)}</span>
                    {row.featured ? <span className="text-xs font-semibold text-[#a15c07]">Featured</span> : null}
                  </span>
                  <span className="mt-1 block truncate text-[15px] font-semibold text-ocean-950 group-hover:text-ocean-800">{row.title}</span>
                  <span className="mt-0.5 block truncate text-xs text-ink-muted">
                    {when(row)}
                    {row.authorName ? ` · ${row.authorName}` : ""} · {row.readMinutes} min read
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <div className="mt-6 rounded-[22px] border border-dashed border-[#c3d0dd] bg-white px-6 py-12 text-center">
          <BookOpenText className="mx-auto h-8 w-8 text-ocean-700" aria-hidden="true" />
          <p className="mt-3 font-semibold text-ocean-950">{rows.length ? "Nothing matches this filter." : "No publications yet."}</p>
          <p className="mx-auto mt-1 max-w-md text-sm leading-6 text-ink-muted">
            {rows.length ? "Try another filter or search." : "Start with a topic patients often ask about, such as signs of sleep apnoea or caring for a CPAP mask."}
          </p>
        </div>
      )}
    </>
  );
}
