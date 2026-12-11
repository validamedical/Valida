"use client";

import { Check, Copy, Link2 } from "lucide-react";
import { useEffect, useState } from "react";

const defaultReviewUrl = "https://validamed.co.ke/?review=1#reviews";

/** Compact share control for the public review form. */
export function ReviewLinkCopy() {
  const [reviewUrl, setReviewUrl] = useState(defaultReviewUrl);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setReviewUrl(`${window.location.origin}/?review=1#reviews`);
  }, []);

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(reviewUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      // The input remains selectable so the link can still be copied manually.
      setCopied(false);
    }
  };

  return (
    <div className="mt-5 flex flex-col gap-2.5 rounded-2xl border border-ocean-100 bg-white/80 p-3.5 sm:flex-row sm:items-center sm:gap-3">
      <div className="flex min-w-0 items-center gap-2 text-sm font-semibold text-ocean-950">
        <Link2 className="h-4 w-4 shrink-0 text-ocean-700" aria-hidden="true" />
        <span>Share the review form</span>
      </div>
      <div className="flex min-w-0 flex-1 items-center gap-2">
        <input
          value={reviewUrl}
          readOnly
          aria-label="Review form link"
          onFocus={(event) => event.currentTarget.select()}
          className="min-w-0 flex-1 rounded-lg border border-[#dbe4ee] bg-[#f8fcff] px-3 py-2 text-xs text-ink-muted outline-none focus:border-ocean-500 focus:ring-2 focus:ring-ocean-100"
        />
        <button
          type="button"
          onClick={copyLink}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-ocean-200 bg-white px-3 py-2 text-xs font-semibold text-ocean-800 transition-colors hover:border-ocean-700 hover:bg-ocean-50"
        >
          {copied ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : <Copy className="h-3.5 w-3.5" aria-hidden="true" />}
          {copied ? "Copied" : "Copy link"}
        </button>
      </div>
    </div>
  );
}
