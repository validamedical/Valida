"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { listenToTopic } from "@/lib/realtime/liveTopics";

/**
 * Re-renders the current page when the server announces a change on a public topic
 * (for example, a review being approved). Renders nothing.
 */
export function LiveRefresh({ topic }: { topic: string }) {
  const router = useRouter();

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const stop = listenToTopic(topic, () => {
      clearTimeout(timer);
      timer = setTimeout(() => router.refresh(), 300);
    });
    return () => {
      clearTimeout(timer);
      stop();
    };
  }, [topic, router]);

  return null;
}
