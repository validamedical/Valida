"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { BellRing, X } from "lucide-react";
import { getBrowserClient } from "@/lib/supabase/browser";

const TABLES = ["orders", "enquiries", "referrals", "reviews", "staff", "publications"] as const;
type Table = (typeof TABLES)[number];
const NEW_LABEL: Partial<Record<Table, string>> = {
  orders: "New order received",
  enquiries: "New enquiry received",
  referrals: "New referral received",
  reviews: "New review to approve",
};

export type LiveStatus = "connecting" | "live" | "offline";
type Notice = { id: number; table: Table; text: string; detail: string };

const detailFor = (table: Table, row: Record<string, unknown>) => {
  if (table === "orders") return `${row.customer_name ?? ""} · ${row.reference ?? ""}`;
  if (table === "enquiries") return `${row.full_name ?? ""} · ${row.topic_label ?? ""}`;
  if (table === "referrals") return `${row.referrer_name ?? ""}${row.is_urgent ? " · urgent" : ""}`;
  if (table === "reviews") return `${row.rating ?? ""} stars`;
  return "";
};

/**
 * Keeps every admin page current. Changes to orders, enquiries, referrals, reviews and the team
 * stream in through Supabase Realtime (filtered by RLS to what this staff member may see); each
 * one re-renders the page from the server, and new submissions also show a short notice.
 */
export function AdminLive({ onStatus }: { onStatus: (status: LiveStatus) => void }) {
  const router = useRouter();
  const [notices, setNotices] = useState<Notice[]>([]);
  const statusRef = useRef(onStatus);
  useEffect(() => {
    statusRef.current = onStatus;
  });

  useEffect(() => {
    const supabase = getBrowserClient();
    let timer: ReturnType<typeof setTimeout> | undefined;
    let counter = 0;
    const refresh = () => {
      clearTimeout(timer);
      // Orders arrive with their items a moment later; wait briefly so both are on screen.
      timer = setTimeout(() => router.refresh(), 700);
    };

    // A fresh name per mount: the client reuses channels by name, and an old one may still be closing.
    let channel = supabase.channel(`admin-live-${Math.random().toString(36).slice(2)}`);
    for (const table of TABLES) {
      channel = channel.on("postgres_changes", { event: "*", schema: "public", table }, (payload) => {
        refresh();
        const text = payload.eventType === "INSERT" ? NEW_LABEL[table] : undefined;
        if (text) {
          const id = ++counter;
          setNotices((current) => [...current.slice(-2), { id, table, text, detail: detailFor(table, payload.new as Record<string, unknown>) }]);
          setTimeout(() => setNotices((current) => current.filter((notice) => notice.id !== id)), 8000);
        }
      });
    }

    // Realtime needs the signed-in session's token so RLS lets staff rows through.
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) supabase.realtime.setAuth(data.session.access_token);
      channel.subscribe((status) => {
        statusRef.current(status === "SUBSCRIBED" ? "live" : status === "CHANNEL_ERROR" || status === "TIMED_OUT" || status === "CLOSED" ? "offline" : "connecting");
      });
    });

    // Catch up on anything missed while the tab was in the background or the laptop slept.
    const onVisible = () => document.visibilityState === "visible" && refresh();
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("online", refresh);

    return () => {
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("online", refresh);
      supabase.removeChannel(channel);
    };
  }, [router]);

  if (!notices.length) return null;
  return (
    <div className="pointer-events-none fixed bottom-4 right-4 z-50 flex w-[min(22rem,calc(100vw-2rem))] flex-col gap-2" aria-live="polite">
      {notices.map((notice) => (
        <div key={notice.id} role="status" className="pointer-events-auto flex items-start gap-3 rounded-2xl border border-ocean-200 bg-white p-4 shadow-[0_18px_40px_rgba(15,47,74,0.18)]">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-ocean-50 text-ocean-700">
            <BellRing className="h-4 w-4" aria-hidden="true" />
          </span>
          <Link href={notice.table === "staff" ? "/admin/account" : `/admin/${notice.table}`} className="min-w-0 flex-1">
            <span className="block text-sm font-semibold text-ocean-950">{notice.text}</span>
            {notice.detail ? <span className="block truncate text-xs text-ink-muted">{notice.detail}</span> : null}
          </Link>
          <button type="button" onClick={() => setNotices((current) => current.filter((item) => item.id !== notice.id))} aria-label="Dismiss" className="rounded-lg p-1 text-ink-muted hover:bg-ocean-50 hover:text-ocean-900">
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      ))}
    </div>
  );
}
