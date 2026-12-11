"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Loader2, MailCheck } from "lucide-react";
import { confirmCustomerSession, resendSignupCode, startPasswordReset, startSignUp, type AccountState } from "@/lib/customers/accountActions";
import { cleanCode, isEmail, normaliseEmail, passwordProblem, PASSWORD_MAX, PASSWORD_MIN } from "@/lib/customers/accountRules";
import { getBrowserClient } from "@/lib/supabase/browser";

type Mode = "signin" | "signup" | "verify" | "forgot" | "reset";
type Notice = { tone: "error" | "info"; text: string } | null;

const field = "mt-1.5 h-12 w-full rounded-xl border border-[#c3d0dd] bg-white px-4 text-[15px] text-ocean-950 outline-none transition placeholder:text-ink-muted/70 focus:border-ocean-700 focus:ring-4 focus:ring-ocean-100";
const label = "text-sm font-semibold text-ocean-950";
const linkButton = "font-semibold text-ocean-800 underline decoration-ocean-300 underline-offset-4 hover:text-ocean-950";

function PasswordInput({ id, name, autoComplete, value, onChange }: { id: string; name: string; autoComplete: string; value: string; onChange: (value: string) => void }) {
  const [shown, setShown] = useState(false);
  return (
    <div className="relative">
      <input
        id={id}
        name={name}
        type={shown ? "text" : "password"}
        required
        maxLength={PASSWORD_MAX}
        autoComplete={autoComplete}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className={`${field} pr-12`}
      />
      <button type="button" onClick={() => setShown((current) => !current)} aria-label={shown ? "Hide password" : "Show password"} aria-pressed={shown} className="absolute right-2 top-[calc(50%+3px)] flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-ink-muted hover:bg-ocean-50 hover:text-ocean-900">
        {shown ? <EyeOff className="h-4 w-4" aria-hidden="true" /> : <Eye className="h-4 w-4" aria-hidden="true" />}
      </button>
    </div>
  );
}

/**
 * Customer sign-in and sign-up. New accounts confirm their email with a code before they can order.
 * `next` is where to go afterwards; without it the current page refreshes with the account signed in.
 */
export function CustomerAuth({ defaultMode = "signin", next, idPrefix = "account" }: { defaultMode?: "signin" | "signup"; next?: string; idPrefix?: string }) {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>(defaultMode);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<Notice>(null);
  const [form, setForm] = useState({ fullName: "", email: "", phone: "", password: "", confirm: "", code: "" });
  // Details typed on this device for the sign-up being verified (see confirmCustomerSession).
  const [pendingSignUp, setPendingSignUp] = useState<{ fullName: string; phone: string; password: string } | null>(null);

  const id = (name: string) => `${idPrefix}-${name}`;
  const set = (name: keyof typeof form) => (value: string) => setForm((current) => ({ ...current, [name]: value }));
  const go = (nextMode: Mode, message: Notice = null) => {
    setMode(nextMode);
    setNotice(message);
    setForm((current) => ({ ...current, password: nextMode === "verify" ? current.password : "", confirm: "", code: "" }));
  };
  const fail = (text: string) => setNotice({ tone: "error", text });

  const finish = async (profile?: { fullName: string; phone: string }) => {
    const result = await confirmCustomerSession(profile);
    if (!result.ok) {
      await getBrowserClient().auth.signOut({ scope: "local" });
      return fail(result.message ?? "That account can't be used here.");
    }
    setPendingSignUp(null);
    if (next) router.push(next);
    router.refresh();
  };

  const run = (task: () => Promise<void>) => async (event?: { preventDefault(): void }) => {
    event?.preventDefault();
    if (busy) return;
    setBusy(true);
    setNotice(null);
    try {
      await task();
    } catch (error) {
      console.error(error);
      fail("Something went wrong. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  };

  const signIn = run(async () => {
    const email = normaliseEmail(form.email);
    if (!isEmail(email) || !form.password) return fail("Enter your email address and password.");
    const { error } = await getBrowserClient().auth.signInWithPassword({ email, password: form.password });
    if (error) {
      if (error.code === "email_not_confirmed" || /not confirmed/i.test(error.message)) {
        const result = await resendSignupCode(email, form.password);
        if (!result.ok) return fail(result.message ?? "We couldn't send a code just now.");
        return go("verify", { tone: "info", text: `Your email isn't verified yet. ${result.message}` });
      }
      if (error.status === 429) return fail("Too many attempts. Wait a few minutes, then try again.");
      return fail("That email and password don't match. Try again, or use “Forgot password”.");
    }
    await finish();
  });

  const signUp = run(async () => {
    if (form.password !== form.confirm) return fail("The two passwords don't match.");
    const weak = passwordProblem(form.password);
    if (weak) return fail(weak);
    const data = new FormData();
    for (const name of ["fullName", "email", "phone", "password"] as const) data.set(name, form[name]);
    const result: AccountState = await startSignUp({}, data);
    if (!result.ok) return fail(result.message ?? "Your account couldn't be created.");
    setPendingSignUp({ fullName: form.fullName, phone: form.phone, password: form.password });
    setForm((current) => ({ ...current, email: result.email ?? current.email }));
    go("verify", { tone: "info", text: result.message ?? "We've emailed you a code." });
  });

  const verify = run(async () => {
    const email = normaliseEmail(form.email);
    const token = cleanCode(form.code);
    if (token.length < 6) return fail("Enter the code from the email.");
    const supabase = getBrowserClient();
    const { error } = await supabase.auth.verifyOtp({ email, token, type: "email" });
    if (error) return fail("That code isn't right or has expired. Check the email, or send a new code.");
    const pending = pendingSignUp;
    // Make sure the password is the one chosen on this device.
    if (pending?.password) {
      const { error: passwordError } = await supabase.auth.updateUser({ password: pending.password });
      if (passwordError && passwordError.code !== "same_password") console.error("Setting password after verification failed", passwordError);
    }
    await finish(pending ? { fullName: pending.fullName, phone: pending.phone } : undefined);
  });

  const resend = run(async () => {
    const pending = pendingSignUp;
    const result = await resendSignupCode(form.email, pending?.password ?? form.password);
    setNotice({ tone: result.ok ? "info" : "error", text: result.message ?? "" });
  });

  const forgot = run(async () => {
    const data = new FormData();
    data.set("email", form.email);
    const result = await startPasswordReset({}, data);
    if (!result.ok) return fail(result.message ?? "We couldn't send a code just now.");
    go("reset", { tone: "info", text: result.message ?? "Check your email for a code." });
  });

  const reset = run(async () => {
    const email = normaliseEmail(form.email);
    const token = cleanCode(form.code);
    if (token.length < 6) return fail("Enter the code from the email.");
    if (form.password !== form.confirm) return fail("The two passwords don't match.");
    const weak = passwordProblem(form.password);
    if (weak) return fail(weak);
    const supabase = getBrowserClient();
    const { error } = await supabase.auth.verifyOtp({ email, token, type: "recovery" });
    if (error) return fail("That code isn't right or has expired. Ask for a new one.");
    const { error: updateError } = await supabase.auth.updateUser({ password: form.password });
    if (updateError && updateError.code !== "same_password") return fail("That password couldn't be used. Try a longer or less common one.");
    await finish();
  });

  const submitLabel: Record<Mode, [string, string]> = {
    signin: ["Sign in", "Signing in…"],
    signup: ["Create account", "Creating account…"],
    verify: ["Verify email", "Checking…"],
    forgot: ["Email me a code", "Sending…"],
    reset: ["Set new password", "Saving…"],
  };
  const handlers: Record<Mode, (event: FormEvent) => void> = { signin: signIn, signup: signUp, verify, forgot, reset };

  return (
    <div>
      {mode === "signin" || mode === "signup" ? (
        <div role="tablist" aria-label="Account" className="grid grid-cols-2 rounded-full bg-ocean-50 p-1 ring-1 ring-ocean-100">
          {(["signin", "signup"] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              role="tab"
              aria-selected={mode === tab}
              onClick={() => go(tab)}
              className={`rounded-full px-4 py-2.5 text-sm font-semibold transition ${mode === tab ? "bg-white text-ocean-950 shadow-sm ring-1 ring-ocean-200" : "text-ocean-800 hover:text-ocean-950"}`}
            >
              {tab === "signin" ? "Sign in" : "Create account"}
            </button>
          ))}
        </div>
      ) : (
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-ocean-50 text-ocean-700 ring-1 ring-ocean-200">
            <MailCheck className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <p className="font-semibold text-ocean-950">{mode === "verify" ? "Check your email" : mode === "forgot" ? "Forgot your password?" : "Choose a new password"}</p>
            <p className="mt-0.5 text-sm leading-6 text-ink-muted">
              {mode === "verify"
                ? `Enter the code we sent to ${form.email}.`
                : mode === "forgot"
                  ? "We'll email you a code to reset it."
                  : `Enter the code we sent to ${form.email} and your new password.`}
            </p>
          </div>
        </div>
      )}

      <form onSubmit={handlers[mode]} noValidate className="mt-5 space-y-4" aria-label={submitLabel[mode][0]}>
        {mode === "signup" ? (
          <>
            <div>
              <label htmlFor={id("name")} className={label}>Full name</label>
              <input id={id("name")} name="fullName" required maxLength={120} autoComplete="name" value={form.fullName} onChange={(event) => set("fullName")(event.target.value)} className={field} />
            </div>
            <div>
              <label htmlFor={id("phone")} className={label}>Phone number</label>
              <input id={id("phone")} name="phone" type="tel" required maxLength={40} autoComplete="tel" placeholder="+254..." value={form.phone} onChange={(event) => set("phone")(event.target.value)} className={field} />
            </div>
          </>
        ) : null}

        {mode === "signin" || mode === "signup" || mode === "forgot" ? (
          <div>
            <label htmlFor={id("email")} className={label}>Email address</label>
            <input id={id("email")} name="email" type="email" required maxLength={254} autoComplete="email" placeholder="you@example.com" value={form.email} onChange={(event) => set("email")(event.target.value)} className={field} />
          </div>
        ) : null}

        {mode === "verify" || mode === "reset" ? (
          <div>
            <label htmlFor={id("code")} className={label}>Code from the email</label>
            <input
              id={id("code")}
              name="code"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={12}
              value={form.code}
              onChange={(event) => set("code")(cleanCode(event.target.value))}
              className={`${field} text-center font-mono text-xl tracking-[0.35em]`}
            />
          </div>
        ) : null}

        {mode === "signin" || mode === "signup" || mode === "reset" ? (
          <div>
            <div className="flex items-baseline justify-between gap-3">
              <label htmlFor={id("password")} className={label}>{mode === "reset" ? "New password" : "Password"}</label>
              {mode === "signin" ? (
                <button type="button" onClick={() => go("forgot")} className="text-xs font-semibold text-ocean-800 hover:text-ocean-950">
                  Forgot password?
                </button>
              ) : null}
            </div>
            <PasswordInput id={id("password")} name="password" autoComplete={mode === "signin" ? "current-password" : "new-password"} value={form.password} onChange={set("password")} />
            {mode !== "signin" ? <p className="mt-1.5 text-xs text-ink-muted">At least {PASSWORD_MIN} characters.</p> : null}
          </div>
        ) : null}

        {mode === "signup" || mode === "reset" ? (
          <div>
            <label htmlFor={id("confirm")} className={label}>Confirm password</label>
            <PasswordInput id={id("confirm")} name="confirm" autoComplete="new-password" value={form.confirm} onChange={set("confirm")} />
          </div>
        ) : null}

        {notice ? (
          <p role={notice.tone === "error" ? "alert" : "status"} className={`rounded-xl border px-4 py-3 text-sm leading-6 ${notice.tone === "error" ? "border-red-200 bg-red-50 text-red-700" : "border-ocean-200 bg-ocean-50 text-ocean-900"}`}>
            {notice.text}
          </p>
        ) : null}

        <button type="submit" disabled={busy} className="glass-blue-button inline-flex w-full items-center justify-center gap-2 rounded-full px-6 py-3.5 text-sm font-semibold disabled:cursor-wait disabled:opacity-75">
          {busy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : null}
          {busy ? submitLabel[mode][1] : submitLabel[mode][0]}
        </button>
      </form>

      <p className="mt-4 text-center text-sm text-ink-muted">
        {mode === "verify" ? (
          <>
            No email? Check spam, or{" "}
            <button type="button" onClick={resend} disabled={busy} className={linkButton}>send a new code</button>
            {" · "}
            <button type="button" onClick={() => go("signup")} className={linkButton}>change details</button>
          </>
        ) : mode === "forgot" || mode === "reset" ? (
          <button type="button" onClick={() => go("signin")} className={linkButton}>Back to sign in</button>
        ) : mode === "signin" ? (
          <>
            New here?{" "}
            <button type="button" onClick={() => go("signup")} className={linkButton}>Create an account</button>
          </>
        ) : (
          <>
            Already have an account?{" "}
            <button type="button" onClick={() => go("signin")} className={linkButton}>Sign in</button>
          </>
        )}
      </p>
    </div>
  );
}
