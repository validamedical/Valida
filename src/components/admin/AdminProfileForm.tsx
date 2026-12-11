"use client";

import { useActionState } from "react";
import { updateProfile, type ProfileState } from "@/lib/admin/profile";

const field = "mt-1.5 h-11 w-full rounded-xl border border-[#c3d0dd] bg-white px-3.5 text-[15px] text-ocean-950 outline-none transition focus:border-ocean-700 focus:ring-4 focus:ring-ocean-100";

/** The signed-in admin's own name, professional title and contact email. */
export function AdminProfileForm({ fullName, email, title }: { fullName: string; email: string | null; title: string | null }) {
  const [state, action, pending] = useActionState<ProfileState, FormData>(updateProfile, {});

  return (
    <form action={action} className="mt-5 space-y-4">
      <div>
        <label htmlFor="profile-name" className="text-sm font-semibold text-ocean-950">
          Full name
        </label>
        <input id="profile-name" name="fullName" required maxLength={120} autoComplete="name" defaultValue={state.fullName ?? fullName} className={field} />
      </div>
      <div>
        <label htmlFor="profile-title" className="text-sm font-semibold text-ocean-950">
          Professional title <span className="font-normal text-ink-muted">(optional)</span>
        </label>
        <input id="profile-title" name="title" maxLength={80} autoComplete="organization-title" placeholder="Respiratory physiotherapist" defaultValue={state.title ?? title ?? ""} aria-describedby="profile-title-hint" className={field} />
        <p id="profile-title-hint" className="mt-1.5 text-xs text-ink-muted">
          Shown beside your name on publications you write or review.
        </p>
      </div>
      <div>
        <label htmlFor="profile-email" className="text-sm font-semibold text-ocean-950">
          Email
        </label>
        <input id="profile-email" name="email" type="email" maxLength={254} autoComplete="email" defaultValue={state.email ?? email ?? ""} aria-describedby="profile-email-hint" className={field} />
        <p id="profile-email-hint" className="mt-1.5 text-xs text-ink-muted">
          Used for password resets. You still sign in with your username.
        </p>
      </div>
      {state.message ? (
        <p role={state.ok ? "status" : "alert"} className={`rounded-xl border px-3 py-2 text-sm ${state.ok ? "border-emerald-200 bg-emerald-50 text-emerald-800" : "border-red-200 bg-red-50 text-red-700"}`}>
          {state.message}
        </p>
      ) : null}
      <button type="submit" disabled={pending} className="inline-flex items-center rounded-full border border-ocean-700 bg-white px-5 py-2.5 text-sm font-semibold text-ocean-800 transition hover:bg-ocean-50 disabled:cursor-wait disabled:opacity-70">
        {pending ? "Saving..." : "Save details"}
      </button>
    </form>
  );
}
