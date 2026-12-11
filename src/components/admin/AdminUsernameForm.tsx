"use client";

import { useActionState, useState } from "react";
import { AtSign } from "lucide-react";
import { changeUsername, type UsernameState } from "@/lib/admin/username";

const field = "mt-1.5 h-11 w-full rounded-xl border border-[#c3d0dd] bg-white px-3.5 text-[15px] text-ocean-950 outline-none transition focus:border-ocean-700 focus:ring-4 focus:ring-ocean-100";

/** Change your own sign-in username (needs the current password). */
export function AdminUsernameForm({ username }: { username: string | null }) {
  const [state, action, pending] = useActionState<UsernameState, FormData>(changeUsername, {});
  const [open, setOpen] = useState(false);
  const current = state.ok ? state.username : username;

  return (
    <div className="mt-6 border-t border-[#e6edf4] pt-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-ocean-950">Username</p>
          <p className="mt-0.5 font-mono text-sm text-ocean-900" data-current-username>
            {current ?? "–"}
          </p>
        </div>
        {open ? null : (
          <button type="button" onClick={() => setOpen(true)} className="inline-flex items-center gap-2 rounded-full border border-[#c3d0dd] bg-white px-4 py-2 text-sm font-semibold text-ocean-800 transition hover:border-ocean-700">
            <AtSign className="h-4 w-4" aria-hidden="true" />
            Change username
          </button>
        )}
      </div>

      {state.ok && !open ? (
        <p role="status" className="mt-3 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-800">
          {state.message}
        </p>
      ) : null}

      {open ? (
        <form action={action} className="mt-4 space-y-4 rounded-2xl border border-ocean-200 bg-ocean-50/50 p-4">
          <div>
            <label htmlFor="username-new" className="text-sm font-semibold text-ocean-950">
              New username
            </label>
            <input
              id="username-new"
              name="username"
              required
              minLength={3}
              maxLength={40}
              pattern="[A-Za-z0-9][A-Za-z0-9._\-]{2,39}"
              autoCapitalize="none"
              autoComplete="username"
              spellCheck={false}
              defaultValue={state.ok ? "" : state.username}
              aria-describedby="username-hint"
              className={field}
            />
            <p id="username-hint" className="mt-1.5 text-xs text-ink-muted">
              3 to 40 characters: letters, numbers, dots, dashes or underscores. You&apos;ll sign in with this from now on.
            </p>
          </div>
          <div>
            <label htmlFor="username-password" className="text-sm font-semibold text-ocean-950">
              Current password
            </label>
            <input id="username-password" name="password" type="password" required maxLength={72} autoComplete="current-password" className={field} />
          </div>
          {state.message && !state.ok ? (
            <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
              {state.message}
            </p>
          ) : null}
          {state.ok ? (
            <p role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-800">
              {state.message}
            </p>
          ) : null}
          <div className="flex flex-wrap gap-2">
            <button type="submit" disabled={pending} className="glass-blue-button inline-flex items-center rounded-full px-5 py-2.5 text-sm font-semibold disabled:cursor-wait disabled:opacity-70">
              {pending ? "Saving…" : "Save username"}
            </button>
            <button type="button" onClick={() => setOpen(false)} className="rounded-full border border-[#c3d0dd] bg-white px-5 py-2.5 text-sm font-semibold text-ocean-800 hover:border-ocean-700">
              {state.ok ? "Done" : "Cancel"}
            </button>
          </div>
        </form>
      ) : null}
    </div>
  );
}
