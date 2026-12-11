"use server";

import { randomBytes } from "node:crypto";
import { revalidatePath } from "next/cache";
import { AVATAR_BUCKET } from "@/lib/admin/avatar";
import { getWorkingStaff, type StaffMember } from "@/lib/admin/staffSession";
import { normaliseUsername, usernameToLoginEmail } from "@/lib/admin/staffLogin";
import { sendAdminInvite, sendAdminPasswordReset } from "@/lib/email/staffEmails";
import { createAdminClient } from "@/lib/supabase/admin";

/**
 * Admin team management. Only the superadmin can use these, and never on their own account or on
 * another superadmin. Each action re-checks the caller's session; writes go through the service role.
 */

/** tempPassword is only returned when it couldn't be emailed, so the super admin can pass it on in person. */
export type TeamState = { ok?: boolean; message?: string; username?: string; fullName?: string; email?: string; tempPassword?: string };

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const NOT_ALLOWED = "Only the super admin can manage the admin team.";
// About 100 years: Supabase's way of saying "banned until access is restored".
const BAN_FOREVER = "876000h";

const temporaryPassword = () => randomBytes(12).toString("base64url");

async function requireSuperadmin(): Promise<StaffMember | null> {
  const staff = await getWorkingStaff();
  return staff?.role === "superadmin" ? staff : null;
}

/** Loads the admin an action targets, refusing the caller's own account and any superadmin. */
async function manageableTarget(caller: StaffMember, formData: FormData) {
  const userId = String(formData.get("userId") ?? "");
  if (!UUID.test(userId) || userId === caller.userId) return null;
  const admin = createAdminClient();
  const { data } = await admin.from("staff").select("user_id, username, full_name, role, active, email, avatar_path").eq("user_id", userId).maybeSingle();
  if (!data || data.role === "superadmin") return null;
  return { admin, target: data };
}

const nameOf = (target: { full_name: string; username: string | null }) => target.full_name || target.username || "This admin";

/** Invite a standard admin: creates their sign-in and emails them the username and a temporary password. */
export async function inviteAdmin(_previous: TeamState, formData: FormData): Promise<TeamState> {
  const caller = await requireSuperadmin();
  if (!caller) return { message: NOT_ALLOWED };

  const username = normaliseUsername(String(formData.get("username") ?? "")).slice(0, 60);
  const fullName = String(formData.get("fullName") ?? "").trim().replace(/\s+/g, " ").slice(0, 120);
  const contactEmail = String(formData.get("email") ?? "").trim().toLowerCase().slice(0, 254);
  const kept = { username, fullName, email: contactEmail };
  if (!fullName) return { ...kept, message: "Enter the new admin's name." };
  if (!EMAIL.test(contactEmail)) return { ...kept, message: "Enter the email address where they should get their sign-in details." };
  const email = usernameToLoginEmail(username);
  if (!email) return { ...kept, message: "Usernames are 3 to 40 characters: lowercase letters, numbers, dots, dashes or underscores, starting with a letter or number." };

  const admin = createAdminClient();
  const { data: taken } = await admin.from("staff").select("user_id").eq("username", username).maybeSingle();
  if (taken) return { ...kept, message: "That username is already in use. Choose another." };

  const tempPassword = temporaryPassword();
  const { data: created, error: createError } = await admin.auth.admin.createUser({
    email,
    password: tempPassword,
    email_confirm: true,
    user_metadata: { full_name: fullName, username },
  });
  if (createError || !created.user) {
    const exists = createError?.message?.toLowerCase().includes("already");
    if (!exists) console.error("Admin invite failed", createError);
    return { ...kept, message: exists ? "That username is already in use. Choose another." : "The admin couldn't be created. Try again in a moment." };
  }

  const { error } = await admin.from("staff").insert({
    user_id: created.user.id,
    username,
    full_name: fullName,
    email: contactEmail,
    role: "admin",
    invited_by: caller.userId,
    must_change_password: true,
  });
  if (error) {
    console.error("Admin invite failed (staff row)", error);
    await admin.auth.admin.deleteUser(created.user.id).catch(() => {});
    return { ...kept, message: "The admin couldn't be created. Try again in a moment." };
  }

  const emailed = await sendAdminInvite({ to: contactEmail, fullName, username, tempPassword, invitedBy: caller.fullName });
  revalidatePath("/admin", "layout");
  return emailed
    ? { ok: true, message: `Invite sent to ${contactEmail}. ${fullName} will be asked to choose a new password when they first sign in.` }
    : { ok: true, ...kept, tempPassword, message: `${fullName}'s account is ready, but the invite email couldn't be sent. Share these details privately instead.` };
}

/** Revoke or restore a standard admin's access. Revoked admins are signed out of the admin area at once. */
export async function setAdminAccess(_previous: TeamState, formData: FormData): Promise<TeamState> {
  const caller = await requireSuperadmin();
  if (!caller) return { message: NOT_ALLOWED };
  const found = await manageableTarget(caller, formData);
  if (!found) return { message: "That admin couldn't be found." };
  const { admin, target } = found;
  const restore = formData.get("access") === "restore";

  // Block sign-in first, then flip the staff flag that every page and policy checks.
  const { error: banError } = await admin.auth.admin.updateUserById(target.user_id, { ban_duration: restore ? "none" : BAN_FOREVER });
  if (banError) {
    console.error("Changing admin access failed (auth)", banError);
    return { message: "Access couldn't be changed. Try again in a moment." };
  }
  const { error } = await admin
    .from("staff")
    .update({ active: restore, revoked_at: restore ? null : new Date().toISOString() })
    .eq("user_id", target.user_id);
  if (error) {
    console.error("Changing admin access failed (staff row)", error);
    return { message: "Access couldn't be changed. Try again in a moment." };
  }
  revalidatePath("/admin", "layout");
  return { ok: true, message: restore ? `${nameOf(target)} can sign in again.` : `${nameOf(target)} no longer has access.` };
}

/** Give a standard admin a new temporary password (emailed to them), for when they've forgotten theirs. */
export async function resetAdminPassword(_previous: TeamState, formData: FormData): Promise<TeamState> {
  const caller = await requireSuperadmin();
  if (!caller) return { message: NOT_ALLOWED };
  const found = await manageableTarget(caller, formData);
  if (!found) return { message: "That admin couldn't be found." };
  const { admin, target } = found;

  const tempPassword = temporaryPassword();
  const { error } = await admin.auth.admin.updateUserById(target.user_id, { password: tempPassword });
  if (error) {
    console.error("Admin password reset failed", error);
    return { message: "The password couldn't be reset. Try again in a moment." };
  }
  await admin.from("staff").update({ must_change_password: true }).eq("user_id", target.user_id);

  const emailed = target.email
    ? await sendAdminPasswordReset({ to: target.email, fullName: target.full_name, username: target.username ?? "", tempPassword })
    : false;
  revalidatePath("/admin", "layout");
  if (emailed) return { ok: true, message: `A new temporary password has been emailed to ${target.email}.` };
  return {
    ok: true,
    username: target.username ?? undefined,
    fullName: target.full_name,
    tempPassword,
    message: target.email ? `The email to ${target.email} couldn't be sent. Share this new password privately.` : `${nameOf(target)} has no email address saved. Share this new password privately.`,
  };
}

/** Delete a standard admin's account for good. Their past order updates stay, without their name. */
export async function deleteAdmin(_previous: TeamState, formData: FormData): Promise<TeamState> {
  const caller = await requireSuperadmin();
  if (!caller) return { message: NOT_ALLOWED };
  const found = await manageableTarget(caller, formData);
  if (!found) return { message: "That admin couldn't be found." };
  const { admin, target } = found;
  // Deleting the auth user also removes the staff row (on delete cascade).
  const { error } = await admin.auth.admin.deleteUser(target.user_id);
  if (error) {
    console.error("Deleting admin failed", error);
    return { message: "The admin couldn't be deleted. Try again in a moment." };
  }
  if (target.avatar_path) await admin.storage.from(AVATAR_BUCKET).remove([target.avatar_path]).catch(() => {});
  revalidatePath("/admin", "layout");
  return { ok: true, message: `${nameOf(target)} has been deleted.` };
}
