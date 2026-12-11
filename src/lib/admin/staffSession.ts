import "server-only";
import { cache } from "react";
import { redirect, unstable_rethrow } from "next/navigation";
import { avatarUrl } from "@/lib/admin/avatar";
import { createSessionClient } from "@/lib/supabase/server";

export type StaffRole = "superadmin" | "admin" | "staff";
export type StaffMember = {
  userId: string;
  /** Internal sign-in address (username@STAFF_LOGIN_DOMAIN). Never emailed. */
  email: string;
  /** Where invites and password resets are sent. */
  contactEmail: string | null;
  username: string | null;
  fullName: string;
  /** Optional professional title, shown on publications ("Respiratory physiotherapist"). */
  title: string | null;
  role: StaffRole;
  avatarUrl: string | null;
  mustChangePassword: boolean;
};

export const roleLabel = (role: StaffRole) => (role === "superadmin" ? "Super admin" : "Admin");

/** The signed-in staff member for this request, or null. Verified with Supabase Auth on every call. Revoked accounts get null. */
export const getStaff = cache(async (): Promise<StaffMember | null> => {
  try {
    const supabase = await createSessionClient();
    const { data: userData, error: userError } = await supabase.auth.getUser();
    if (userError || !userData.user) return null;

    const { data: staff, error } = await supabase
      .from("staff")
      .select("full_name, title, role, username, active, email, avatar_path, must_change_password")
      .eq("user_id", userData.user.id)
      .maybeSingle();
    if (error || !staff || !staff.active) return null;
    return {
      userId: userData.user.id,
      email: userData.user.email ?? "",
      contactEmail: staff.email,
      username: staff.username,
      fullName: staff.full_name,
      title: staff.title ?? null,
      role: staff.role,
      avatarUrl: avatarUrl(staff.avatar_path),
      mustChangePassword: staff.must_change_password,
    };
  } catch (error) {
    unstable_rethrow(error);
    console.error("Staff session check failed", error);
    return null;
  }
});

/**
 * Use at the top of every admin page. Accounts still on a temporary password are sent to Account
 * to choose their own, unless the page allows it (the layout and the Account page do).
 */
export async function requireStaff({ allowPasswordSetup = false } = {}) {
  const staff = await getStaff();
  if (!staff) redirect("/admin/login");
  if (staff.mustChangePassword && !allowPasswordSetup) redirect("/admin/account?setup=1");
  return staff;
}

/** For server actions: the signed-in staff member, or null if signed out or still on a temporary password. */
export async function getWorkingStaff() {
  const staff = await getStaff();
  return staff && !staff.mustChangePassword ? staff : null;
}
