"use client";

import { Check, Copy, Link2 } from "lucide-react";
import { useState, useSyncExternalStore } from "react";

const REVIEW_FORM_PATH = "/?review=1#reviews";
const noSubscribe = () => () => {};

/** Share control for the public review form: a link people can open, and a button that copies it. */
export function ReviewLinkCopy() {
  // The address of the site being viewed, so a preview shares its own link; the live address while server rendering.
  const reviewUrl = useSyncExternalStore(noSubscribe, () => `${window.location.origin}${REVIEW_FORM_PATH}`, () => `https://validamed.co.ke${REVIEW_FORM_PATH}`);
  const [copied, setCopied] = useState<boolean | null>(null);

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(reviewUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(null), 2200);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-2 text-sm">
      <span className="inline-flex items-center gap-2 font-semibold text-ocean-950">
        <Link2 className="h-4 w-4 shrink-0 text-ocean-700" aria-hidden="true" />
        Share the review form:
      </span>
      {/* A plain link, so opening it loads the page with the review form already open. */}
      <a href={reviewUrl} className="font-semibold text-ocean-700 underline decoration-ocean-300 underline-offset-4 hover:text-ocean-950 hover:decoration-ocean-700">
        Valida Medical review form
      </a>
      <button
        type="button"
        onClick={copyLink}
        className="inline-flex items-center gap-1.5 rounded-full border border-ocean-200 bg-white px-3 py-1.5 text-xs font-semibold text-ocean-800 transition-colors hover:border-ocean-700 hover:bg-ocean-50"
      >
        {copied ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : <Copy className="h-3.5 w-3.5" aria-hidden="true" />}
        {copied ? "Copied" : "Copy link"}
      </button>
      {copied === false ? <span className="text-xs text-ink-muted">Couldn&rsquo;t copy. Right-click the link and choose &ldquo;Copy link&rdquo;.</span> : null}
      <span className="sr-only" aria-live="polite">
        {copied ? "Link copied" : ""}
      </span>
    </div>
  );
}
