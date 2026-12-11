"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { UserRound } from "lucide-react";
import { accountGreeting } from "@/lib/customers/accountActions";
import { getBrowserClient } from "@/lib/supabase/browser";

/** Fired after the customer changes their name, so the header updates without a reload. */
export const ACCOUNT_CHANGED_EVENT = "valida:account-changed";

/**
 * Header link to the customer account. Signed-in customers see their first name. The name is
 * fetched here in their own browser after the page loads, so pages served to everyone never contain it.
 * `compact` is the small-screen version (their initial in a circle).
 */
export function AccountLink({ compact = false }: { compact?: boolean }) {
  const [firstName, setFirstName] = useState<string | null>(null);

  useEffect(() => {
    const supabase = getBrowserClient();
    let cancelled = false;
    const load = async () => {
      // Only ask the server when this browser holds a session at all.
      const { data } = await supabase.auth.getSession();
      const greeting = data.session ? await accountGreeting().catch(() => null) : null;
      if (!cancelled) setFirstName(greeting?.firstName ?? null);
    };
    void load();
    const { data: listener } = supabase.auth.onAuthStateChange((event) => {
      if (event === "SIGNED_IN" || event === "SIGNED_OUT" || event === "USER_UPDATED") void load();
    });
    window.addEventListener(ACCOUNT_CHANGED_EVENT, load);
    return () => {
      cancelled = true;
      listener.subscription.unsubscribe();
      window.removeEventListener(ACCOUNT_CHANGED_EVENT, load);
    };
  }, []);

  const label = firstName ? `Your account, signed in as ${firstName}` : "Your account";

  if (compact) {
    return (
      <Link
        href="/account"
        aria-label={label}
        className={`inline-flex h-11 w-11 items-center justify-center rounded-full border shadow-[0_2px_8px_rgba(16,62,81,0.08)] transition-colors ${firstName ? "border-ocean-700 bg-ocean-700 text-base font-semibold text-white hover:bg-ocean-800" : "border-ocean-200 bg-white text-ocean-800 hover:bg-ocean-50"}`}
      >
        {firstName ? <span aria-hidden="true">{firstName[0].toUpperCase()}</span> : <UserRound className="h-5 w-5" aria-hidden="true" />}
      </Link>
    );
  }
  return (
    <Link href="/account" aria-label={firstName ? label : undefined} className="inline-flex max-w-[10rem] items-center gap-2 transition-colors hover:text-ocean-950">
      {firstName ? (
        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-ocean-700 text-[11px] font-semibold text-white" aria-hidden="true">
          {firstName[0].toUpperCase()}
        </span>
      ) : (
        <UserRound className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
      )}
      <span className="truncate" data-account-name={firstName ?? undefined}>
        {firstName ?? "Account"}
      </span>
    </Link>
  );
}
