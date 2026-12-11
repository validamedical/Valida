"use server";

import { revalidatePath } from "next/cache";
import { staffLoginDomain } from "@/lib/admin/staffLogin";
import { getCustomer } from "@/lib/customers/customerSession";
import { isEmail, isPhone, NAME_MAX, normaliseEmail, passwordProblem, phoneDigits } from "@/lib/customers/accountRules";
import { sendResetCode, sendSignupCode } from "@/lib/email/accountEmails";
import { keyedHash, requestIpHash } from "@/lib/security/requestGuard";
import { createAdminClient } from "@/lib/supabase/admin";
import { createSessionClient } from "@/lib/supabase/server";

/**
 * Customer account actions that need the server: creating the account and emailing codes.
 * Signing in, entering codes and choosing a new password happen in the browser with Supabase Auth,
 * so Supabase's own per-visitor limits apply to each customer.
 */

export type AccountState = { ok?: boolean; message?: string; email?: string; fullName?: string; phone?: string };

type CodeKind = "signup_code" | "reset_code";
// Per visitor and per email address, in a rolling 15 minutes.
const CODE_LIMITS = { ip: 6, email: 3, minutes: 15 };
const SLOW_DOWN = "You've asked for several codes in the last few minutes. Wait a little, then try again.";

async function tooManyCodes(kind: CodeKind, ipHash: string, emailHash: string) {
  try {
    const since = new Date(Date.now() - CODE_LIMITS.minutes * 60_000).toISOString();
    const admin = createAdminClient();
    const [byIp, byEmail] = await Promise.all([
      admin.from("account_events").select("id", { count: "exact", head: true }).eq("kind", kind).eq("ip_hash", ipHash).gte("created_at", since),
      admin.from("account_events").select("id", { count: "exact", head: true }).eq("kind", kind).eq("email_hash", emailHash).gte("created_at", since),
    ]);
    return (byIp.count ?? 0) >= CODE_LIMITS.ip || (byEmail.count ?? 0) >= CODE_LIMITS.email;
  } catch (error) {
    console.error("Account rate-limit check failed", error);
    return false;
  }
}

async function recordCode(kind: CodeKind, ipHash: string, emailHash: string) {
  const { error } = await createAdminClient().from("account_events").insert({ kind, ip_hash: ipHash, email_hash: emailHash });
  if (error) console.error("Recording account event failed", error);
}

const isStaffAddress = (email: string) => email.endsWith(`@${staffLoginDomain()}`);

/** Step 1 of sign-up: create the (unverified) account and email a verification code. */
export async function startSignUp(_previous: AccountState, formData: FormData): Promise<AccountState> {
  const fullName = String(formData.get("fullName") ?? "").trim().replace(/\s+/g, " ").slice(0, NAME_MAX);
  const email = normaliseEmail(String(formData.get("email") ?? ""));
  const phone = String(formData.get("phone") ?? "").trim().slice(0, 40);
  const password = String(formData.get("password") ?? "");
  const kept = { fullName, email, phone };

  if (!fullName) return { ...kept, message: "Enter your full name." };
  if (!isEmail(email) || isStaffAddress(email)) return { ...kept, message: "Enter a valid email address." };
  if (!isPhone(phone)) return { ...kept, message: "Enter your phone number, for example +254 712 345678." };
  const weak = passwordProblem(password);
  if (weak) return { ...kept, message: weak };

  const ipHash = await requestIpHash();
  const emailHash = keyedHash(email);
  if (await tooManyCodes("signup_code", ipHash, emailHash)) return { ...kept, message: SLOW_DOWN };

  const admin = createAdminClient();
  const { data, error } = await admin.auth.admin.generateLink({ type: "signup", email, password, options: { data: { full_name: fullName, phone } } });
  if (error || !data.user) {
    if (error?.code === "email_exists" || error?.status === 422) {
      return { ...kept, message: "There's already an account with this email. Sign in instead, or use “Forgot password”." };
    }
    console.error("Customer sign-up failed", error);
    return { ...kept, message: "Your account couldn't be created just now. Try again in a moment." };
  }

  // Signing up again before verifying keeps the first password unless it's updated here.
  if (!data.user.email_confirmed_at) {
    const { error: updateError } = await admin.auth.admin.updateUserById(data.user.id, { password, user_metadata: { full_name: fullName, phone } });
    if (updateError) console.error("Updating pending sign-up failed", updateError);
  }

  const { error: profileError } = await admin
    .from("customers")
    .upsert({ user_id: data.user.id, full_name: fullName, phone, phone_digits: phoneDigits(phone) }, { onConflict: "user_id" });
  if (profileError) {
    console.error("Saving customer profile failed", profileError);
    return { ...kept, message: "Your account couldn't be created just now. Try again in a moment." };
  }

  await recordCode("signup_code", ipHash, emailHash);
  const sent = await sendSignupCode({ to: email, fullName, code: data.properties.email_otp });
  if (!sent) return { ...kept, message: "We couldn't email your code just now. Check the address and try again." };
  return { ok: true, ...kept, message: `We've emailed a code to ${email}.` };
}

/** Send a new verification code to someone whose sign-in failed because their email isn't verified yet. */
export async function resendSignupCode(email: string, password: string): Promise<AccountState> {
  const address = normaliseEmail(email);
  if (!isEmail(address) || isStaffAddress(address) || !password) return { message: "Enter your email and password." };
  const ipHash = await requestIpHash();
  const emailHash = keyedHash(address);
  if (await tooManyCodes("signup_code", ipHash, emailHash)) return { email: address, message: SLOW_DOWN };

  const admin = createAdminClient();
  const { data, error } = await admin.auth.admin.generateLink({ type: "signup", email: address, password });
  if (error || !data.user || data.user.email_confirmed_at) return { email: address, message: "That email is already verified. Sign in with your password." };
  const { data: profile } = await admin.from("customers").select("full_name").eq("user_id", data.user.id).maybeSingle();
  if (!profile) return { email: address, message: "Create an account first." };

  await recordCode("signup_code", ipHash, emailHash);
  const sent = await sendSignupCode({ to: address, fullName: profile.full_name, code: data.properties.email_otp });
  return sent ? { ok: true, email: address, message: `We've emailed a new code to ${address}.` } : { email: address, message: "We couldn't email your code just now. Try again in a moment." };
}

/** Forgot password: email a reset code. The reply is the same whether or not the account exists. */
export async function startPasswordReset(_previous: AccountState, formData: FormData): Promise<AccountState> {
  const email = normaliseEmail(String(formData.get("email") ?? ""));
  if (!isEmail(email)) return { email, message: "Enter the email address you signed up with." };
  const generic: AccountState = { ok: true, email, message: `If there's an account for ${email}, we've emailed it a reset code.` };
  if (isStaffAddress(email)) return generic;

  const ipHash = await requestIpHash();
  const emailHash = keyedHash(email);
  if (await tooManyCodes("reset_code", ipHash, emailHash)) return { email, message: SLOW_DOWN };
  await recordCode("reset_code", ipHash, emailHash);

  const admin = createAdminClient();
  const { data, error } = await admin.auth.admin.generateLink({ type: "recovery", email });
  if (error || !data.user) return generic;
  const { data: profile } = await admin.from("customers").select("full_name").eq("user_id", data.user.id).maybeSingle();
  if (!profile) return generic; // staff accounts reset through the super admin
  await sendResetCode({ to: email, fullName: profile.full_name, code: data.properties.email_otp });
  return generic;
}

/**
 * After signing in or verifying in the browser: confirm this is a customer account, or sign it out here.
 * Right after verifying a new account, the browser passes the name and phone it signed up with, so the
 * profile always matches the person who proved they own the email (someone else may have re-submitted
 * the sign-up form for the same address before it was verified).
 */
export async function confirmCustomerSession(profile?: { fullName: string; phone: string }): Promise<AccountState> {
  let customer = await getCustomer();
  const fullName = profile?.fullName.trim().replace(/\s+/g, " ").slice(0, NAME_MAX) ?? "";
  const phone = profile?.phone.trim().slice(0, 40) ?? "";
  if (customer && fullName && isPhone(phone)) {
    const { error } = await createAdminClient().from("customers").update({ full_name: fullName, phone, phone_digits: phoneDigits(phone) }).eq("user_id", customer.userId);
    if (!error) customer = { ...customer, fullName, phone };
  }
  if (customer) {
    // Orders placed before accounts existed (same, now verified, email) join this account.
    const { error } = await createAdminClient()
      .from("orders")
      .update({ customer_user_id: customer.userId })
      .is("customer_user_id", null)
      .ilike("customer_email", customer.email.replace(/[\\%_]/g, (match) => `\\${match}`));
    if (error) console.error("Linking earlier orders failed", error);
    revalidatePath("/", "layout");
    return { ok: true, email: customer.email, fullName: customer.fullName };
  }
  const supabase = await createSessionClient();
  await supabase.auth.signOut({ scope: "local" });
  return { message: "This isn't a customer account. Create an account with your email address to order online." };
}

/** Update the signed-in customer's name and phone number. */
export async function updateCustomerProfile(_previous: AccountState, formData: FormData): Promise<AccountState> {
  const customer = await getCustomer();
  if (!customer) return { message: "Your session has ended. Sign in again." };
  const fullName = String(formData.get("fullName") ?? "").trim().replace(/\s+/g, " ").slice(0, NAME_MAX);
  const phone = String(formData.get("phone") ?? "").trim().slice(0, 40);
  if (!fullName) return { fullName, phone, message: "Enter your full name." };
  if (!isPhone(phone)) return { fullName, phone, message: "Enter your phone number, for example +254 712 345678." };

  const { error } = await createAdminClient().from("customers").update({ full_name: fullName, phone, phone_digits: phoneDigits(phone) }).eq("user_id", customer.userId);
  if (error) {
    console.error("Customer profile update failed", error);
    return { fullName, phone, message: "Your details couldn't be saved. Try again in a moment." };
  }
  revalidatePath("/account");
  revalidatePath("/order");
  return { ok: true, fullName, phone, message: "Your details are saved." };
}

/**
 * First name for the site header. Called from the visitor's own browser, so it is never part of a
 * page that is cached or shared; returns null for anyone not signed in as a verified customer.
 */
export async function accountGreeting(): Promise<{ firstName: string } | null> {
  const customer = await getCustomer();
  if (!customer) return null;
  return { firstName: customer.fullName.trim().split(/\s+/)[0]?.slice(0, 40) || "Account" };
}
