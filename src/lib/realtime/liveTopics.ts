"use client";

import type { RealtimeChannel } from "@supabase/supabase-js";
import { getBrowserClient } from "@/lib/supabase/browser";
import { LIVE_EVENT } from "@/lib/realtime/topics";

type Entry = { channel: RealtimeChannel; listeners: Set<() => void>; closeTimer?: ReturnType<typeof setTimeout> };
const entries = new Map<string, Entry>();

/**
 * Listen for "changed" nudges on a public topic. One shared subscription per topic; it's kept for a
 * moment after the last listener leaves, so quick remounts (navigation, React dev mode) reuse it.
 */
export function listenToTopic(topic: string, listener: () => void) {
  let entry = entries.get(topic);
  if (!entry) {
    const listeners = new Set<() => void>();
    const channel = getBrowserClient()
      .channel(topic)
      .on("broadcast", { event: LIVE_EVENT }, () => listeners.forEach((notify) => notify()))
      .subscribe();
    entry = { channel, listeners };
    entries.set(topic, entry);
  }
  clearTimeout(entry.closeTimer);
  entry.listeners.add(listener);

  const current = entry;
  return () => {
    current.listeners.delete(listener);
    if (current.listeners.size) return;
    current.closeTimer = setTimeout(() => {
      if (current.listeners.size || entries.get(topic) !== current) return;
      entries.delete(topic);
      void getBrowserClient().removeChannel(current.channel);
    }, 2000);
  };
}
