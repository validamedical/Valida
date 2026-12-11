"use client";

import { useActionState } from "react";
import { changePassword, type FormState } from "@/lib/admin/actions";

const field = "mt-2 h-12 w-full rounded-xl border border-[#c3d0dd] bg-white px-4 text-[15px] text-ocean-950 outline-none transition focus:border-ocean-700 focus:ring-4 focus:ring-ocean-100";

const passwordFields = [
  { id: "current", label: "Current password", autoComplete: "current-password" },
  { id: "next", label: "New password", autoComplete: "new-password" },
  { id: "confirm", label: "Confirm new password", autoComplete: "new-password" },
] as const;

export function AdminPasswordForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(changePassword, {});

  return (
    <form action={action} className="relative overflow-hidden rounded-[22px] border border-[#dbe7f1] bg-white p-5 shadow-[0_8px_24px_rgba(15,47,74,0.05)] sm:p-6">
      <div className="pointer-events-none absolute -right-24 -top-24 h-56 w-56 rounded-full bg-ocean-100 blur-3xl" aria-hidden="true" />

      <div className="relative">
        <h2 className="text-lg font-semibold text-ocean-950">Change password</h2>
        <p className="mt-1 text-sm leading-6 text-ink-muted">Enter your current password, then choose a new one. You&apos;ll sign in again afterwards.</p>
      </div>

      <div className="relative mt-5 space-y-4">
        {passwordFields.map((input) => (
          <div key={input.id}>
            <label htmlFor={`password-${input.id}`} className="text-sm font-semibold text-ocean-950">
              {input.label}
            </label>
            <input id={`password-${input.id}`} name={input.id} type="password" required minLength={input.id === "current" ? undefined : 10} maxLength={72} autoComplete={input.autoComplete} className={field} />
          </div>
        ))}
      </div>

      <p className="relative mt-5 text-xs leading-5 text-ink-muted">Use at least 10 characters. A short phrase of three or four words is easier to remember and harder to guess.</p>

      {state.message ? (
        <p role={state.ok ? "status" : "alert"} className={`relative mt-5 rounded-xl border px-4 py-3 text-sm leading-5 ${state.ok ? "border-emerald-200 bg-emerald-50 text-emerald-800" : "border-red-200 bg-red-50 text-red-700"}`}>
          {state.message}
        </p>
      ) : null}

      <button type="submit" disabled={pending} className="glass-blue-button relative mt-6 inline-flex w-full items-center justify-center rounded-full px-6 py-3.5 text-sm font-semibold disabled:cursor-wait disabled:opacity-70">
        {pending ? "Saving..." : "Change password"}
      </button>

    </form>
  );
}
