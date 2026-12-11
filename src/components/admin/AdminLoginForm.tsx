"use client";

import Image from "next/image";
import Link from "next/link";
import { useActionState, useEffect, useState } from "react";
import { signIn, type FormState } from "@/lib/admin/actions";

const field = "mt-2 h-12 w-full rounded-xl border border-[#c3d0dd] bg-white px-4 text-[15px] text-ocean-950 outline-none transition placeholder:text-ink-muted/70 focus:border-ocean-700 focus:ring-4 focus:ring-ocean-100";

const nairobiTime = (date: Date, options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("en-KE", { timeZone: "Africa/Nairobi", ...options }).format(date);

const greetingFor = (date: Date) => {
  const hour = Number(nairobiTime(date, { hour: "2-digit", hour12: false }));
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
};

export function AdminLoginForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(signIn, {});
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    const update = () => setNow(new Date());
    update();
    const interval = window.setInterval(update, 1000);
    return () => window.clearInterval(interval);
  }, []);

  const greeting = now ? greetingFor(now) : "Welcome";
  const dateLabel = now ? nairobiTime(now, { weekday: "long", day: "numeric", month: "long", year: "numeric" }) : "Local time";
  const timeLabel = now ? nairobiTime(now, { hour: "numeric", minute: "2-digit", second: "2-digit" }) : "Loading time…";

  return (
    <form action={action} className="relative overflow-hidden rounded-[30px] border border-ocean-200 bg-white p-6 shadow-[0_24px_70px_rgba(15,47,74,0.14)] sm:p-9">
      <div className="pointer-events-none absolute -right-24 -top-24 h-56 w-56 rounded-full bg-ocean-100 blur-3xl" aria-hidden="true" />

      <div className="relative flex items-center justify-between gap-4">
        <Link href="/" aria-label="Valida Medical home" className="flex min-w-0 items-center gap-3">
          <span className="relative flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-full border border-ocean-300 bg-white shadow-[0_6px_18px_rgba(45,127,216,0.14)]">
            <Image src="/logo.svg" alt="" fill className="object-contain p-1" priority aria-hidden="true" />
          </span>
          <span className="min-w-0">
            <span className="block whitespace-nowrap font-display text-[1.45rem] font-normal italic leading-none tracking-[-0.02em] text-ocean-950">Valida Medical</span>
            <span className="mt-1 block text-xs text-ink-muted">Staff workspace</span>
          </span>
        </Link>
        <span className="inline-flex shrink-0 rounded-full border border-ocean-200 bg-ocean-50 px-3 py-1.5 text-[11px] font-semibold text-ocean-800">Secure</span>
      </div>

      <div className="relative mt-8 text-center">
        <p className="text-sm font-semibold text-ocean-700">{greeting}</p>
        <h1 className="mt-1 text-3xl font-semibold tracking-tight text-ocean-950 sm:text-4xl">
          Staff <span className="font-display font-normal italic text-ocean-700">sign in</span>
        </h1>
        <p className="mt-3 text-sm leading-6 text-ink-muted">Access orders, enquiries, referrals and reviews from one private workspace.</p>
      </div>

      <div className="relative mt-6 flex items-center justify-center gap-3 rounded-2xl border border-ocean-200 bg-ocean-50 px-4 py-3 text-center">
        <span className="min-w-0">
          <span className="block truncate text-xs font-semibold text-ocean-950">{dateLabel}</span>
          <span className="mt-0.5 block text-xs text-ink-muted">{timeLabel} · Nairobi time</span>
        </span>
      </div>

      <div className="relative mt-7">
        <label htmlFor="admin-username" className="text-sm font-semibold text-ocean-950">Username</label>
        {/* React resets the form after each attempt; keep the username so only the password needs retyping. */}
        <input id="admin-username" name="username" type="text" required autoComplete="username" autoCapitalize="none" spellCheck={false} defaultValue={state.username} className={field} />

        <label htmlFor="admin-password" className="mt-5 block text-sm font-semibold text-ocean-950">Password</label>
        <input id="admin-password" name="password" type="password" required autoComplete="current-password" className={field} />
      </div>

      {state.message ? (
        <p role="alert" className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm leading-5 text-red-700">
          {state.message}
        </p>
      ) : null}

      <button type="submit" disabled={pending} className="glass-blue-button relative mt-6 inline-flex w-full items-center justify-center rounded-full px-6 py-3.5 text-sm font-semibold disabled:cursor-wait disabled:opacity-70">
        {pending ? "Signing in…" : "Sign in to workspace"}
      </button>

      <p className="relative mt-5 text-xs leading-5 text-ink-muted">
        Staff access only. If you need access, contact the Valida Medical administrator.
      </p>
    </form>
  );
}
