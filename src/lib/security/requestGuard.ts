import "server-only";
import { createHmac } from "node:crypto";
import { headers } from "next/headers";
import { createAdminClient } from "@/lib/supabase/admin";

export type GuardedTable = "enquiries" | "orders" | "referrals" | "reviews";

/** Submissions allowed per address in a rolling window, per form. */
const LIMITS: Record<GuardedTable, { max: number; minutes: number }> = {
  enquiries: { max: 5, minutes: 10 },
  orders: { max: 5, minutes: 10 },
  referrals: { max: 5, minutes: 10 },
  reviews: { max: 3, minutes: 60 },
};

/**
 * A keyed hash of the visitor's IP address. The raw address is never stored; the hash is only
 * used to slow down repeated submissions from the same place.
 */
export async function requestIpHash() {
  const list = await headers();
  const ip = list.get("x-forwarded-for")?.split(",")[0]?.trim() || list.get("x-real-ip")?.trim() || "unknown";
  return keyedHash(ip);
}

/** Keyed SHA-256 of a value (an IP or email), for rate limits without storing the value itself. */
export function keyedHash(value: string) {
  const key = process.env.IP_HASH_SECRET || process.env.SUPABASE_SECRET_KEY || "valida";
  return createHmac("sha256", key).update(value).digest("hex").slice(0, 64);
}

/** True when this address has already sent the maximum number of submissions recently. Fails open. */
export async function isRateLimited(table: GuardedTable, ipHash: string) {
  const { max, minutes } = LIMITS[table];
  try {
    const since = new Date(Date.now() - minutes * 60_000).toISOString();
    const { count, error } = await createAdminClient()
      .from(table)
      .select("id", { count: "exact", head: true })
      .eq("ip_hash", ipHash)
      .gte("created_at", since);
    if (error) throw error;
    return (count ?? 0) >= max;
  } catch (error) {
    console.error(`Rate-limit check failed for ${table}`, error);
    return false;
  }
}

export const TOO_MANY_MESSAGE = "We have received several messages from you in the last few minutes. Please wait a little before sending another, or call or WhatsApp us.";
