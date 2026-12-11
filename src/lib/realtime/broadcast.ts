import "server-only";
import { LIVE_EVENT } from "@/lib/realtime/topics";

/** Tell open pages listening on these topics to refresh. Never throws; a missed nudge only delays an update. */
export async function broadcastChange(...topics: string[]) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!url || !key || !topics.length) return;
  try {
    const response = await fetch(`${url.replace(/\/+$/, "")}/realtime/v1/api/broadcast`, {
      method: "POST",
      headers: { apikey: key, "Content-Type": "application/json" },
      body: JSON.stringify({ messages: topics.map((topic) => ({ topic, event: LIVE_EVENT, payload: { at: Date.now() }, private: false })) }),
      cache: "no-store",
    });
    if (!response.ok) console.error(`Live update not sent (${response.status})`, (await response.text().catch(() => "")).slice(0, 200));
  } catch (error) {
    console.error("Live update not sent", error);
  }
}
