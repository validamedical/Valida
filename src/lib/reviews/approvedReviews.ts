import "server-only";
import { unstable_rethrow } from "next/navigation";
import { connection } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";

export type WebsiteReview = {
  id: string;
  rating: number;
  service: string;
  highlights: string[];
  body: string;
  displayName: string;
  createdAt: string;
};

/** Reviews the team has approved, newest first. Returns an empty list if the database is unavailable. */
export async function getApprovedReviews(limit = 8): Promise<WebsiteReview[]> {
  // Approvals should show straight away, so this is read on each request rather than at build time.
  await connection();
  try {
    const { data, error } = await createAdminClient()
      .from("reviews")
      .select("id, rating, service, highlights, body, display_name, created_at")
      .eq("status", "approved")
      .order("created_at", { ascending: false })
      .limit(limit);
    if (error) throw error;
    return (data ?? []).map((row) => ({
      id: row.id,
      rating: row.rating,
      service: row.service,
      highlights: row.highlights ?? [],
      body: row.body,
      displayName: row.display_name,
      createdAt: row.created_at,
    }));
  } catch (error) {
    unstable_rethrow(error);
    console.error("Approved reviews could not be loaded", error);
    return [];
  }
}
