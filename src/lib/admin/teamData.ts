import "server-only";
import { avatarUrl } from "@/lib/admin/avatar";
import { createAdminClient } from "@/lib/supabase/admin";
import type { StaffRole } from "@/lib/admin/staffSession";

export type TeamMember = {
  userId: string;
  username: string | null;
  fullName: string;
  role: StaffRole;
  active: boolean;
  createdAt: string;
  revokedAt: string | null;
  lastSignInAt: string | null;
  email: string | null;
  avatarUrl: string | null;
  mustChangePassword: boolean;
};

/** Everyone with admin access, superadmin first. Read with the service role; call only after requireStaff(). */
export async function listTeam(): Promise<TeamMember[]> {
  const admin = createAdminClient();
  const { data, error } = await admin
    .from("staff")
    .select("user_id, username, full_name, role, active, created_at, revoked_at, email, avatar_path, must_change_password")
    .order("created_at", { ascending: true });
  if (error || !data) {
    console.error("Loading the admin team failed", error);
    return [];
  }

  // Last sign-in comes from Supabase Auth. The team is small, so one page is plenty.
  const lastSignIn = new Map<string, string | null>();
  const { data: users } = await admin.auth.admin.listUsers({ page: 1, perPage: 200 });
  for (const user of users?.users ?? []) lastSignIn.set(user.id, user.last_sign_in_at ?? null);

  const rank = (role: StaffRole) => (role === "superadmin" ? 0 : 1);
  return data
    .map((row) => ({
      userId: row.user_id,
      username: row.username,
      fullName: row.full_name,
      role: row.role as StaffRole,
      active: row.active,
      createdAt: row.created_at,
      revokedAt: row.revoked_at,
      lastSignInAt: lastSignIn.get(row.user_id) ?? null,
      email: row.email,
      avatarUrl: avatarUrl(row.avatar_path),
      mustChangePassword: row.must_change_password,
    }))
    .sort((a, b) => rank(a.role) - rank(b.role));
}
