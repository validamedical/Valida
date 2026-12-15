"use client";

import { ArrowUpRight } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { GoogleMark } from "@/components/homepage/GoogleMark";

/**
 * RepU's embed script (free plan). Once on the page it fills every [data-repu-inline] element,
 * including ones added later by client-side navigation, and marks each one so it is never filled twice.
 */
const REPU_SCRIPT = "https://business.repu.ai/widget/reviews.js";

/**
 * RepU fails silently: if it is blocked, offline, or the address isn't on the widget's allowed list,
 * nothing appears. If no carousel has appeared this long after loading starts, the Google link shows instead.
 */
const GIVE_UP_AFTER_MS = 12_000;

/**
 * Height of RepU's carousel (its cards are a fixed size), and the inset of its cards (10px top and bottom,
 * 4px at the sides). The loading cards and the fallback use the same, so nothing moves when they swap.
 */
const SLOT = "h-[269px] px-1 py-2.5";

let scriptLoad: Promise<void> | null = null;

/** Adds RepU's script to the page once; later calls share that load. A failed load is tried again next time. */
function loadRepuScript() {
  if (!scriptLoad && document.querySelector(`script[src="${REPU_SCRIPT}"]`)) scriptLoad = Promise.resolve();
  scriptLoad ??= new Promise<void>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = REPU_SCRIPT;
    script.async = true;
    script.addEventListener("load", () => resolve(), { once: true });
    script.addEventListener(
      "error",
      () => {
        script.remove();
        scriptLoad = null;
        reject(new Error("RepU reviews script could not be loaded"));
      },
      { once: true },
    );
    document.body.appendChild(script);
  });
  return scriptLoad;
}

/** Google reviews from Valida Medical's Google Business Profile, shown through RepU's carousel. */
export function GoogleReviewsWidget({ widgetId, googleUrl }: { widgetId: string; googleUrl: string }) {
  const frameRef = useRef<HTMLDivElement>(null);
  const widgetRef = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "failed">("loading");

  useEffect(() => {
    const frame = frameRef.current;
    const widget = widgetRef.current;
    if (!frame || !widget) return;
    let timer = 0;

    // RepU replaces the element's contents once the reviews arrive; a late arrival still replaces the fallback.
    const filled = new MutationObserver(() => {
      if (!widget.childElementCount) return;
      filled.disconnect();
      window.clearTimeout(timer);
      setStatus("ready");
    });
    filled.observe(widget, { childList: true });

    const giveUp = () => {
      if (!widget.childElementCount) setStatus("failed");
    };

    // Load when the section is getting close, so visitors who never scroll this far don't download it.
    const near = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        near.disconnect();
        timer = window.setTimeout(giveUp, GIVE_UP_AFTER_MS);
        loadRepuScript().catch(giveUp);
      },
      { rootMargin: "600px 0px" },
    );
    near.observe(frame);

    return () => {
      near.disconnect();
      filled.disconnect();
      window.clearTimeout(timer);
    };
  }, []);

  return (
    // Sized to its cards, so RepU's cards sit in the shared reviews row instead of scrolling on their own.
    <div ref={frameRef} className="w-max">
      {/* The embed element from RepU's snippet. RepU fills it; React never renders anything inside it. */}
      <div ref={widgetRef} data-repu-inline={widgetId} />

      {status === "loading" ? (
        <div className={`flex gap-3.5 ${SLOT}`}>
          <p role="status" className="sr-only">
            Loading Google reviews
          </p>
          {[0, 1, 2, 3].map((index) => (
            <div key={index} aria-hidden="true" className="h-full w-[300px] shrink-0 rounded-[14px] border border-[#dbe4ee] bg-white/70 p-3.5 motion-safe:animate-pulse">
              <div className="flex items-center gap-2.5">
                <div className="h-9 w-9 rounded-full bg-ocean-100/70" />
                <div className="h-3 w-28 rounded-full bg-ocean-100/70" />
              </div>
              <div className="mt-5 h-2.5 w-full rounded-full bg-ocean-100/60" />
              <div className="mt-2.5 h-2.5 w-11/12 rounded-full bg-ocean-100/60" />
              <div className="mt-2.5 h-2.5 w-3/4 rounded-full bg-ocean-100/60" />
            </div>
          ))}
        </div>
      ) : null}

      {status === "failed" ? (
        <div className={SLOT}>
          <div className="flex h-full w-[300px] flex-col items-start justify-center gap-3 rounded-[14px] border border-[#dbe4ee] bg-white p-5 text-sm leading-6 text-ink-muted">
            <GoogleMark className="h-6 w-6" />
            <p>Our Google reviews can&rsquo;t be shown here right now.</p>
            <a href={googleUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 font-semibold text-ocean-800 underline-offset-4 hover:underline">
              Read them on Google
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="sr-only">(opens in a new tab)</span>
            </a>
          </div>
        </div>
      ) : null}
    </div>
  );
}
