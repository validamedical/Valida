import "server-only";
import { cache } from "react";
import { ADMIN_SECTIONS, type AdminSection } from "@/lib/admin/sections";
import { createSessionClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

/** Admin data for the dashboard and sidebar. Reads go through the signed-in staff session (RLS). */

export const SECTIONS = Object.keys(ADMIN_SECTIONS) as AdminSection[];

/** Open records per section, for the sidebar badges and dashboard cards. Shared within a request. */
export const getOpenCounts = cache(async (): Promise<Record<AdminSection, number>> => {
  const supabase = await createSessionClient();
  const entries = await Promise.all(
    SECTIONS.map(async (section) => {
      const { count } = await supabase
        .from(ADMIN_SECTIONS[section].table)
        .select("id", { count: "exact", head: true })
        .in("status", [...ADMIN_SECTIONS[section].openStatuses]);
      return [section, count ?? 0] as const;
    }),
  );
  return Object.fromEntries(entries) as Record<AdminSection, number>;
});

export type ActivityItem = { section: AdminSection; id: string; title: string; detail: string; status: string; createdAt: string };

export type Dashboard = {
  open: Record<AdminSection, number>;
  newThisWeek: Record<AdminSection, number>;
  total: Record<AdminSection, number>;
  urgentReferrals: number;
  ordersThisMonth: { count: number; value: number };
  rating: { average: number | null; count: number };
  team: { active: number; revoked: number };
  recent: ActivityItem[];
};

const nairobiMonthStart = () => {
  const [year, month] = new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Nairobi", year: "numeric", month: "2-digit" }).format(new Date()).split("-");
  return new Date(`${year}-${month}-01T00:00:00+03:00`).toISOString();
};

export async function getDashboard(): Promise<Dashboard> {
  const supabase = await createSessionClient();
  const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();

  const countWhere = async (section: AdminSection, since?: string) => {
    let query = supabase.from(ADMIN_SECTIONS[section].table).select("id", { count: "exact", head: true });
    if (since) query = query.gte("created_at", since);
    const { count } = await query;
    return count ?? 0;
  };

  const [open, weekly, totals, urgent, monthOrders, ratings, team, recentRows] = await Promise.all([
    getOpenCounts(),
    Promise.all(SECTIONS.map(async (section) => [section, await countWhere(section, weekAgo)] as const)),
    Promise.all(SECTIONS.map(async (section) => [section, await countWhere(section)] as const)),
    supabase.from("referrals").select("id", { count: "exact", head: true }).eq("is_urgent", true).in("status", [...ADMIN_SECTIONS.referrals.openStatuses]),
    supabase.from("orders").select("estimated_total").gte("created_at", nairobiMonthStart()).neq("status", "cancelled").limit(1000),
    supabase.from("reviews").select("rating").eq("status", "approved").limit(1000),
    createAdminClient().from("staff").select("active"),
    Promise.all([
      supabase.from("orders").select("id, reference, customer_name, item_count, status, created_at").order("created_at", { ascending: false }).limit(6),
      supabase.from("enquiries").select("id, reference, full_name, topic_label, status, created_at").order("created_at", { ascending: false }).limit(6),
      supabase.from("referrals").select("id, reference, referrer_name, is_urgent, status, created_at").order("created_at", { ascending: false }).limit(6),
      supabase.from("reviews").select("id, display_name, rating, status, created_at").order("created_at", { ascending: false }).limit(6),
    ]),
  ]);

  const orderValues = (monthOrders.data ?? []).map((row) => Number(row.estimated_total) || 0);
  const ratingValues = (ratings.data ?? []).map((row) => Number(row.rating)).filter((value) => value > 0);
  const [orders, enquiries, referrals, reviews] = recentRows;

  const recent: ActivityItem[] = [
    ...(orders.data ?? []).map((row) => ({
      section: "orders" as const, id: row.id, title: row.customer_name, status: row.status, createdAt: row.created_at,
      detail: `${row.reference} · ${row.item_count} item${row.item_count === 1 ? "" : "s"}`,
    })),
    ...(enquiries.data ?? []).map((row) => ({
      section: "enquiries" as const, id: row.id, title: row.full_name, status: row.status, createdAt: row.created_at,
      detail: `${row.reference} · ${row.topic_label}`,
    })),
    ...(referrals.data ?? []).map((row) => ({
      section: "referrals" as const, id: row.id, title: row.referrer_name, status: row.status, createdAt: row.created_at,
      detail: `${row.reference}${row.is_urgent ? " · urgent" : ""}`,
    })),
    ...(reviews.data ?? []).map((row) => ({
      section: "reviews" as const, id: row.id, title: row.display_name || "Website review", status: row.status, createdAt: row.created_at,
      detail: `${row.rating} star${row.rating === 1 ? "" : "s"}`,
    })),
  ]
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, 8);

  return {
    open,
    newThisWeek: Object.fromEntries(weekly) as Record<AdminSection, number>,
    total: Object.fromEntries(totals) as Record<AdminSection, number>,
    urgentReferrals: urgent.count ?? 0,
    ordersThisMonth: { count: orderValues.length, value: orderValues.reduce((sum, value) => sum + value, 0) },
    rating: { average: ratingValues.length ? ratingValues.reduce((sum, value) => sum + value, 0) / ratingValues.length : null, count: ratingValues.length },
    team: { active: (team.data ?? []).filter((row) => row.active).length, revoked: (team.data ?? []).filter((row) => !row.active).length },
    recent,
  };
}
