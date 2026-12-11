"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@supabase/supabase-js";
import { getWorkingStaff } from "@/lib/admin/staffSession";
import { normaliseUsername, usernameToLoginEmail } from "@/lib/admin/staffLogin";
import { sendUsernameChanged } from "@/lib/email/staffEmails";
import { createAdminClient } from "@/lib/supabase/admin";

export type UsernameState = { ok?: boolean; message?: string; username?: string };

/**
 * Any admin (super admin included) can change their own sign-in username. The username maps to the
 * internal sign-in address, so both the staff row and the Supabase Auth user are updated together.
 * The current password is required, and the admin's contact email gets a security notice.
 */
export async function changeUsername(_previous: UsernameState, formData: FormData): Promise<UsernameState> {
  const staff = await getWorkingStaff();
  if (!staff) return { message: "Your session has ended. Sign in again." };

  const username = normaliseUsername(String(formData.get("username") ?? "")).slice(0, 60);
  const password = String(formData.get("password") ?? "").slice(0, 200);
  const loginEmail = usernameToLoginEmail(username);
  if (!loginEmail) return { username, message: "Usernames are 3 to 40 characters: lowercase letters, numbers, dots, dashes or underscores, starting with a letter or number." };
  if (username === staff.username) return { username, message: "That's already your username." };
  if (!password) return { username, message: "Enter your current password to confirm." };

  // Confirm it's really them, with a throwaway client so this session isn't touched.
  const checker = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, { auth: { persistSession: false, autoRefreshToken: false } });
  const { error: checkError } = await checker.auth.signInWithPassword({ email: staff.email, password });
  if (checkError) return { username, message: "Your current password isn't right." };
  await checker.auth.signOut({ scope: "local" }).catch(() => {});

  const admin = createAdminClient();
  const { data: taken } = await admin.from("staff").select("user_id").eq("username", username).maybeSingle();
  if (taken) return { username, message: "That username is already in use. Choose another." };

  // Sign-in address first; if the staff row can't follow, put the address back.
  const { error: authError } = await admin.auth.admin.updateUserById(staff.userId, { email: loginEmail, email_confirm: true });
  if (authError) {
    const exists = /already|exists/i.test(authError.message);
    if (!exists) console.error("Changing sign-in address failed", authError);
    return { username, message: exists ? "That username is already in use. Choose another." : "Your username couldn't be changed. Try again in a moment." };
  }
  const { error } = await admin.from("staff").update({ username }).eq("user_id", staff.userId);
  if (error) {
    console.error("Changing username failed", error);
    await admin.auth.admin.updateUserById(staff.userId, { email: staff.email, email_confirm: true }).catch(() => {});
    return { username, message: error.code === "23505" ? "That username is already in use. Choose another." : "Your username couldn't be changed. Try again in a moment." };
  }

  if (staff.contactEmail) {
    await sendUsernameChanged({ to: staff.contactEmail, fullName: staff.fullName, oldUsername: staff.username ?? "", newUsername: username });
  }
  revalidatePath("/admin", "layout");
  return { ok: true, username, message: `Your username is now ${username}. Use it the next time you sign in.` };
}
