"use server";

import { revalidatePath } from "next/cache";
import { after } from "next/server";
import { redirect } from "next/navigation";
import { ADMIN_SECTIONS, isAdminSection } from "@/lib/admin/sections";
import { getStaff, getWorkingStaff } from "@/lib/admin/staffSession";
import { createClient } from "@supabase/supabase-js";
import { normaliseUsername, usernameToLoginEmail } from "@/lib/admin/staffLogin";
import { sendOrderStatusUpdate } from "@/lib/email/customerEmails";
import { broadcastChange } from "@/lib/realtime/broadcast";
import { orderTopic, REVIEWS_TOPIC } from "@/lib/realtime/topics";
import { createAdminClient } from "@/lib/supabase/admin";
import { createSessionClient } from "@/lib/supabase/server";

export type FormState = { ok?: boolean; message?: string; username?: string };

const WRONG = "That username and password didn't match. Try again, or ask the super admin to reset your password.";

/** Staff sign-in with a username and password (Supabase Auth). Only people on the staff list get in. */
export async function signIn(_previous: FormState, formData: FormData): Promise<FormState> {
  const username = normaliseUsername(String(formData.get("username") ?? "")).slice(0, 80);
  const password = String(formData.get("password") ?? "").slice(0, 200);
  if (!username || !password) return { username, message: "Enter your username and password." };

  const email = usernameToLoginEmail(username);
  if (!email) return { username, message: WRONG };

  const supabase = await createSessionClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return { username, message: WRONG };

  const { data: userData } = await supabase.auth.getUser();
  const { data: staff } = userData.user ? await supabase.from("staff").select("user_id, active, must_change_password").eq("user_id", userData.user.id).maybeSingle() : { data: null };
  if (!staff || !staff.active) {
    await supabase.auth.signOut({ scope: "local" });
    return { username, message: staff ? "Access for this account has been revoked. Ask the super admin to restore it." : "This account doesn't have staff access." };
  }
  redirect(staff.must_change_password ? "/admin/account?setup=1" : "/admin");
}

/** Change the signed-in staff member's password. The current password is checked first. */
export async function changePassword(_previous: FormState, formData: FormData): Promise<FormState> {
  const staff = await getStaff();
  if (!staff) return { message: "Your session has ended. Sign in again." };

  const current = String(formData.get("current") ?? "");
  const next = String(formData.get("next") ?? "");
  const confirm = String(formData.get("confirm") ?? "");
  if (!current || !next) return { message: "Fill in all three fields." };
  if (next.length < 10) return { message: "Use at least 10 characters for the new password." };
  if (next.length > 72) return { message: "Use 72 characters or fewer for the new password." };
  if (next !== confirm) return { message: "The new passwords don't match." };
  if (next === current) return { message: "Choose a password you haven't used here before." };

  // Check the current password with a throwaway client, so the signed-in session isn't touched.
  const checker = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, { auth: { persistSession: false, autoRefreshToken: false } });
  const { error: checkError } = await checker.auth.signInWithPassword({ email: staff.email, password: current });
  if (checkError) return { message: "Your current password isn't right." };
  // Only end this throwaway session; the default ("global") would sign the staff member out everywhere.
  await checker.auth.signOut({ scope: "local" }).catch(() => {});

  const supabase = await createSessionClient();
  const { error } = await supabase.auth.updateUser({ password: next });
  if (error) {
    console.error("Password change failed", error);
    return { message: "The password couldn't be changed. Try a longer or less common password." };
  }
  // They've now chosen their own password, so the temporary-password lock comes off.
  if (staff.mustChangePassword) {
    const { error: flagError } = await createAdminClient().from("staff").update({ must_change_password: false }).eq("user_id", staff.userId);
    if (flagError) console.error("Clearing the temporary-password flag failed", flagError);
  }
  // End only this browser session so the user must authenticate with the new password.
  await supabase.auth.signOut({ scope: "local" });
  redirect("/admin/login");
}

export async function signOut() {
  const supabase = await createSessionClient();
  await supabase.auth.signOut();
  redirect("/admin/login");
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const clip = (value: FormDataEntryValue | null, max: number) => {
  const text = String(value ?? "").trim().slice(0, max);
  return text || null;
};

/** Update the status and notes of one record. Access is checked here and again by Row Level Security. */
export async function updateRecord(_previous: FormState, formData: FormData): Promise<FormState> {
  const staff = await getWorkingStaff();
  if (!staff) return { message: "Your session has ended. Sign in again." };

  const section = formData.get("section");
  const id = String(formData.get("id") ?? "");
  const status = String(formData.get("status") ?? "");
  if (!isAdminSection(section) || !UUID.test(id)) return { message: "That record couldn't be found." };
  const config = ADMIN_SECTIONS[section];
  if (!config.statuses.some((option) => option.value === status)) return { message: "Choose a valid status." };

  const changes: Record<string, string | null> = { status };
  if (section === "reviews") {
    changes.moderator_note = clip(formData.get("note"), 1000);
    changes.moderated_at = new Date().toISOString();
  } else {
    changes.staff_note = clip(formData.get("note"), 2000);
  }
  if (section === "orders") changes.customer_update = clip(formData.get("customerUpdate"), 500);

  const supabase = await createSessionClient();

  // For orders, remember what the customer last saw, so they're only emailed about real changes.
  const before =
    section === "orders"
      ? (await supabase.from("orders").select("reference, status, customer_update, customer_email, customer_name").eq("id", id).maybeSingle()).data
      : null;

  const { data, error } = await supabase.from(config.table).update(changes).eq("id", id).select("id");
  if (error || !data?.length) {
    console.error(`Admin update failed (${section})`, error);
    return { message: "That change couldn't be saved. Refresh the page and try again." };
  }

  const customerUpdate = changes.customer_update ?? null;
  const notify = before?.customer_email && (before.status !== status || (customerUpdate && customerUpdate !== before.customer_update));
  if (before && notify) {
    after(() => sendOrderStatusUpdate({ to: before.customer_email, customerName: before.customer_name, reference: before.reference, status, customerUpdate }));
  }

  // Other admins see the change through Realtime; public pages get a nudge to refresh.
  const customerVisible = before && (before.status !== status || customerUpdate !== before.customer_update);
  if (section === "reviews") after(() => broadcastChange(REVIEWS_TOPIC));
  if (before && customerVisible) after(() => broadcastChange(orderTopic(before.reference)));

  revalidatePath("/admin", "layout");
  if (section === "reviews") revalidatePath("/");
  return { ok: true, message: notify ? "Saved. The customer has been emailed the update." : "Saved." };
}

/** Permanently remove one submitted record. Deletion is limited to admin and superadmin accounts. */
export async function deleteRecord(_previous: FormState, formData: FormData): Promise<FormState> {
  const staff = await getWorkingStaff();
  if (!staff) return { message: "Your session has ended. Sign in again." };
  if (staff.role === "staff") return { message: "Only admins can delete records." };

  const section = formData.get("section");
  const id = String(formData.get("id") ?? "");
  if (!isAdminSection(section) || !UUID.test(id)) return { message: "That record couldn't be found." };

  const config = ADMIN_SECTIONS[section];
  const { data, error } = await createAdminClient().rpc("admin_delete_record", { p_table: config.table, p_id: id });
  if (error || data !== true) {
    console.error(`Admin delete failed (${section})`, error);
    return { message: "That record couldn't be deleted. Refresh the page and try again." };
  }

  revalidatePath("/admin", "layout");
  if (section === "reviews") {
    revalidatePath("/");
    after(() => broadcastChange(REVIEWS_TOPIC));
  }
  return { ok: true, message: "Record deleted." };
}
