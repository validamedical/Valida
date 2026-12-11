"use client";

import { useActionState, useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { ACCOUNT_CHANGED_EVENT } from "@/components/account/AccountLink";
import { updateCustomerProfile, type AccountState } from "@/lib/customers/accountActions";
import { passwordProblem, PASSWORD_MAX, PASSWORD_MIN } from "@/lib/customers/accountRules";
import { getBrowserClient } from "@/lib/supabase/browser";

const field = "mt-1.5 h-11 w-full rounded-xl border border-[#c3d0dd] bg-white px-3.5 text-[15px] text-ocean-950 outline-none transition focus:border-ocean-700 focus:ring-4 focus:ring-ocean-100";
const label = "text-sm font-semibold text-ocean-950";

function Message({ ok, text }: { ok?: boolean; text?: string }) {
  if (!text) return null;
  return (
    <p role={ok ? "status" : "alert"} className={`rounded-xl border px-3 py-2 text-sm ${ok ? "border-emerald-200 bg-emerald-50 text-emerald-800" : "border-red-200 bg-red-50 text-red-700"}`}>
      {text}
    </p>
  );
}

export function AccountSignOut({ className = "" }: { className?: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  return (
    <button
      type="button"
      disabled={busy}
      onClick={async () => {
        setBusy(true);
        await getBrowserClient().auth.signOut({ scope: "local" });
        router.push("/account");
        router.refresh();
      }}
      className={`inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold transition disabled:opacity-60 ${className}`}
    >
      <LogOut className="h-4 w-4" aria-hidden="true" />
      {busy ? "Signing out…" : "Sign out"}
    </button>
  );
}

/** Name and phone number; the email address is the sign-in and can't be changed here. */
export function AccountProfileForm({ fullName, phone, email }: { fullName: string; phone: string; email: string }) {
  const [state, action, pending] = useActionState<AccountState, FormData>(updateCustomerProfile, {});
  // Let the header pick up a new first name.
  useEffect(() => {
    if (state.ok) window.dispatchEvent(new Event(ACCOUNT_CHANGED_EVENT));
  }, [state]);
  return (
    <form action={action} className="space-y-4">
      <div>
        <label htmlFor="profile-name" className={label}>Full name</label>
        <input id="profile-name" name="fullName" required maxLength={120} autoComplete="name" defaultValue={state.fullName ?? fullName} className={field} />
      </div>
      <div>
        <label htmlFor="profile-phone" className={label}>Phone number</label>
        <input id="profile-phone" name="phone" type="tel" required maxLength={40} autoComplete="tel" defaultValue={state.phone ?? phone} className={field} />
      </div>
      <div>
        <p className={label}>Email</p>
        <p className="mt-1.5 break-all rounded-xl bg-ocean-50/70 px-3.5 py-2.5 text-[15px] text-ocean-900">{email}</p>
        <p className="mt-1 text-xs text-ink-muted">Your sign-in. Order confirmations and updates go here.</p>
      </div>
      <Message ok={state.ok} text={state.message} />
      <button type="submit" disabled={pending} className="inline-flex items-center rounded-full border border-ocean-700 bg-white px-5 py-2.5 text-sm font-semibold text-ocean-800 transition hover:bg-ocean-50 disabled:cursor-wait disabled:opacity-70">
        {pending ? "Saving…" : "Save details"}
      </button>
    </form>
  );
}

/** Change password: the current one is checked first, then the new one is set. */
export function AccountPasswordForm({ email }: { email: string }) {
  const [values, setValues] = useState({ current: "", next: "", confirm: "" });
  const [state, setState] = useState<{ ok?: boolean; text?: string }>({});
  const [busy, setBusy] = useState(false);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (busy) return;
    if (!values.current) return setState({ text: "Enter your current password." });
    const weak = passwordProblem(values.next);
    if (weak) return setState({ text: weak });
    if (values.next !== values.confirm) return setState({ text: "The new passwords don't match." });
    setBusy(true);
    setState({});
    const supabase = getBrowserClient();
    const { error: checkError } = await supabase.auth.signInWithPassword({ email, password: values.current });
    if (checkError) {
      setBusy(false);
      return setState({ text: "Your current password isn't right." });
    }
    const { error } = await supabase.auth.updateUser({ password: values.next });
    setBusy(false);
    if (error) return setState({ text: error.code === "same_password" ? "Choose a password you haven't used here before." : "That password couldn't be used. Try a longer or less common one." });
    setValues({ current: "", next: "", confirm: "" });
    setState({ ok: true, text: "Your password has been changed." });
  };

  const input = (name: keyof typeof values, text: string, autoComplete: string) => (
    <div>
      <label htmlFor={`password-${name}`} className={label}>{text}</label>
      <input
        id={`password-${name}`}
        type="password"
        required
        maxLength={PASSWORD_MAX}
        autoComplete={autoComplete}
        value={values[name]}
        onChange={(event) => setValues((current) => ({ ...current, [name]: event.target.value }))}
        className={field}
      />
    </div>
  );

  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      {input("current", "Current password", "current-password")}
      {input("next", "New password", "new-password")}
      {input("confirm", "Confirm new password", "new-password")}
      <p className="text-xs text-ink-muted">At least {PASSWORD_MIN} characters.</p>
      <Message ok={state.ok} text={state.text} />
      <button type="submit" disabled={busy} className="inline-flex items-center rounded-full border border-ocean-700 bg-white px-5 py-2.5 text-sm font-semibold text-ocean-800 transition hover:bg-ocean-50 disabled:cursor-wait disabled:opacity-70">
        {busy ? "Saving…" : "Change password"}
      </button>
    </form>
  );
}
