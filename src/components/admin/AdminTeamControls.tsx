"use client";

import { useActionState, useState } from "react";
import { Ban, Check, Copy, KeyRound, RotateCcw, Trash2, UserPlus } from "lucide-react";
import { deleteAdmin, inviteAdmin, resetAdminPassword, setAdminAccess, type TeamState } from "@/lib/admin/team";

const field = "mt-1.5 h-11 w-full rounded-xl border border-[#c3d0dd] bg-white px-3.5 text-[15px] text-ocean-950 outline-none transition focus:border-ocean-700 focus:ring-4 focus:ring-ocean-100";
const smallButton = "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition disabled:cursor-wait disabled:opacity-60";

function Message({ state }: { state: TeamState }) {
  if (!state.message || state.tempPassword) return null;
  return (
    <p role={state.ok ? "status" : "alert"} className={`mt-3 rounded-xl border px-3 py-2 text-sm ${state.ok ? "border-emerald-200 bg-emerald-50 text-emerald-800" : "border-red-200 bg-red-50 text-red-700"}`}>
      {state.message}
    </p>
  );
}

/** Shows a one-time temporary password with a copy button. It is never shown again after the page changes. */
function TemporaryPassword({ state }: { state: TeamState }) {
  const [copied, setCopied] = useState(false);
  if (!state.tempPassword) return null;
  const copy = async () => {
    await navigator.clipboard.writeText(`Username: ${state.username}\nTemporary password: ${state.tempPassword}`).catch(() => {});
    setCopied(true);
  };
  return (
    <div role="status" className="mt-4 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
      <p className="font-semibold">{state.message}</p>
      <dl className="mt-3 grid gap-2 sm:grid-cols-2">
        <div className="min-w-0">
          <dt className="text-xs text-emerald-800/80">Username</dt>
          <dd className="mt-0.5 break-all font-mono text-[15px]">{state.username}</dd>
        </div>
        <div className="min-w-0">
          <dt className="text-xs text-emerald-800/80">Temporary password</dt>
          <dd className="mt-0.5 break-all font-mono text-[15px]" data-temp-password>
            {state.tempPassword}
          </dd>
        </div>
      </dl>
      <button type="button" onClick={copy} className={`${smallButton} mt-3 border-emerald-300 bg-white text-emerald-800 hover:border-emerald-600`}>
        {copied ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : <Copy className="h-3.5 w-3.5" aria-hidden="true" />}
        {copied ? "Copied" : "Copy both"}
      </button>
      <p className="mt-3 text-xs leading-5 text-emerald-800/90">
        This password is shown once. Share it privately (in person or by phone). They&apos;ll be asked to choose their own when they sign in.
      </p>
    </div>
  );
}

/** Superadmin only: create a standard admin account. */
export function InviteAdminForm() {
  const [state, action, pending] = useActionState<TeamState, FormData>(inviteAdmin, {});
  const [open, setOpen] = useState(false);

  if (!open && !state.tempPassword) {
    return (
      <button type="button" onClick={() => setOpen(true)} className="glass-blue-button inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold">
        <UserPlus className="h-4 w-4" aria-hidden="true" />
        Invite admin
      </button>
    );
  }

  return (
    <div className="w-full rounded-2xl border border-ocean-200 bg-ocean-50/50 p-4 sm:p-5">
      <form action={action} key={state.tempPassword ?? "invite"}>
        <p className="text-sm font-semibold text-ocean-950">Invite a standard admin</p>
        <p className="mt-1 text-sm leading-6 text-ink-muted">
          We&apos;ll email them their username, a temporary password and the sign-in link. They&apos;ll work the orders, enquiries, referrals and reviews queues; only you can manage the team.
        </p>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="invite-name" className="text-sm font-semibold text-ocean-950">
              Full name
            </label>
            <input id="invite-name" name="fullName" required maxLength={120} autoComplete="off" defaultValue={state.tempPassword ? "" : state.fullName} className={field} />
          </div>
          <div>
            <label htmlFor="invite-username" className="text-sm font-semibold text-ocean-950">
              Username
            </label>
            <input
              id="invite-username"
              name="username"
              required
              minLength={3}
              maxLength={40}
              pattern="[A-Za-z0-9][A-Za-z0-9._\-]{2,39}"
              autoCapitalize="none"
              autoComplete="off"
              spellCheck={false}
              placeholder="e.g. jane-admin"
              defaultValue={state.tempPassword ? "" : state.username}
              aria-describedby="invite-username-hint"
              className={field}
            />
            <p id="invite-username-hint" className="mt-1.5 text-xs text-ink-muted">
              3 to 40 characters: letters, numbers, dots, dashes or underscores.
            </p>
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="invite-email" className="text-sm font-semibold text-ocean-950">
              Email address
            </label>
            <input id="invite-email" name="email" type="email" required maxLength={254} autoComplete="off" spellCheck={false} placeholder="name@example.com" defaultValue={state.tempPassword ? "" : state.email} className={field} />
          </div>
        </div>
        <Message state={state} />
        <div className="mt-4 flex flex-wrap gap-2">
          <button type="submit" disabled={pending} className="glass-blue-button inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold disabled:cursor-wait disabled:opacity-70">
            <UserPlus className="h-4 w-4" aria-hidden="true" />
            {pending ? "Sending invite..." : state.ok ? "Invite another" : "Send invite"}
          </button>
          <button type="button" onClick={() => setOpen(false)} className="rounded-full border border-[#c3d0dd] bg-white px-5 py-2.5 text-sm font-semibold text-ocean-800 hover:border-ocean-700">
            Close
          </button>
        </div>
      </form>
      <TemporaryPassword state={state} />
    </div>
  );
}

/** Superadmin only: revoke or restore access, reset the password, or delete one standard admin. */
export function AdminMemberActions({ userId, name, active, hasEmail }: { userId: string; name: string; active: boolean; hasEmail: boolean }) {
  const [accessState, accessAction, accessPending] = useActionState<TeamState, FormData>(setAdminAccess, {});
  const [resetState, resetAction, resetPending] = useActionState<TeamState, FormData>(resetAdminPassword, {});
  const [deleteState, deleteAction, deletePending] = useActionState<TeamState, FormData>(deleteAdmin, {});
  const [confirmDelete, setConfirmDelete] = useState(false);

  return (
    <div className="w-full">
      <div className="flex flex-wrap gap-2">
        <form action={accessAction}>
          <input type="hidden" name="userId" value={userId} />
          <input type="hidden" name="access" value={active ? "revoke" : "restore"} />
          <button
            type="submit"
            disabled={accessPending}
            className={`${smallButton} ${active ? "border-amber-300 bg-white text-amber-800 hover:border-amber-600" : "border-emerald-300 bg-white text-emerald-800 hover:border-emerald-600"}`}
          >
            {active ? <Ban className="h-3.5 w-3.5" aria-hidden="true" /> : <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />}
            {accessPending ? "Saving..." : active ? "Revoke access" : "Restore access"}
            <span className="sr-only"> for {name}</span>
          </button>
        </form>
        {active ? (
          <form action={resetAction}>
            <input type="hidden" name="userId" value={userId} />
            <button
              type="submit"
              disabled={resetPending}
              title={hasEmail ? "Emails them a new temporary password" : "No email saved: the new password is shown here for you to pass on"}
              className={`${smallButton} border-[#c3d0dd] bg-white text-ocean-800 hover:border-ocean-700`}
            >
              <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
              {resetPending ? "Resetting..." : "Reset password"}
              <span className="sr-only"> for {name}</span>
            </button>
          </form>
        ) : null}
        {confirmDelete ? (
          <form action={deleteAction} className="flex flex-wrap items-center gap-2">
            <input type="hidden" name="userId" value={userId} />
            <span className="text-xs font-semibold text-red-700">Delete {name} for good?</span>
            <button type="submit" disabled={deletePending} className={`${smallButton} border-red-600 bg-red-600 text-white hover:bg-red-700`}>
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              {deletePending ? "Deleting..." : "Yes, delete"}
            </button>
            <button type="button" onClick={() => setConfirmDelete(false)} className={`${smallButton} border-[#c3d0dd] bg-white text-ocean-800`}>
              Keep
            </button>
          </form>
        ) : (
          <button type="button" onClick={() => setConfirmDelete(true)} className={`${smallButton} border-red-200 bg-white text-red-700 hover:border-red-500`}>
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            Delete
            <span className="sr-only"> {name}</span>
          </button>
        )}
      </div>
      <Message state={accessState} />
      <Message state={deleteState} />
      <Message state={resetState} />
      <TemporaryPassword state={resetState} />
    </div>
  );
}
