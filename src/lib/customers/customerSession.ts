import "server-only";
import { cache } from "react";
import { unstable_rethrow } from "next/navigation";
import { createAdminClient } from "@/lib/supabase/admin";
import { createSessionClient } from "@/lib/supabase/server";

export type Customer = { userId: string; email: string; fullName: string; phone: string };

/**
 * The signed-in customer for this request, or null. The session is verified with Supabase Auth;
 * the profile is read with the service role (customers can't query the table themselves).
 */
export const getCustomer = cache(async (): Promise<Customer | null> => {
  try {
    const supabase = await createSessionClient();
    const { data, error } = await supabase.auth.getUser();
    if (error || !data.user?.email || !data.user.email_confirmed_at) return null;
    const { data: row } = await createAdminClient().from("customers").select("full_name, phone").eq("user_id", data.user.id).maybeSingle();
    if (!row) return null;
    return { userId: data.user.id, email: data.user.email, fullName: row.full_name, phone: row.phone };
  } catch (error) {
    unstable_rethrow(error);
    console.error("Customer session check failed", error);
    return null;
  }
});
