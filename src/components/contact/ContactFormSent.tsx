"use client";

import { CheckCircle2, MessageCircle, Phone } from "lucide-react";
import { useEffect, useRef } from "react";
import { siteConfig } from "@/config/site";

const { contact } = siteConfig;

/** Shown after an enquiry has been received online. */
export function ContactFormSent({ reference, replyBy }: { reference: string; replyBy?: string }) {
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    headingRef.current?.focus();
  }, []);

  const followUp = `https://wa.me/${contact.whatsapp}?text=${encodeURIComponent(`Hello Valida Medical, I sent enquiry ${reference} on the website.`)}`;
  const how = replyBy === "Email" ? "by email" : replyBy === "WhatsApp" ? "on WhatsApp" : "by phone";

  return (
    <div role="status">
      <div className="flex items-start gap-4">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-ocean-100 text-ocean-700" aria-hidden="true">
          <CheckCircle2 className="h-6 w-6" />
        </span>
        <div>
          <h3 ref={headingRef} tabIndex={-1} className="text-lg font-semibold text-ocean-950 outline-none">
            Thank you, your enquiry is <span className="font-display font-normal italic text-ocean-700">with our team</span>
          </h3>
          <p className="mt-1 text-sm leading-6 text-ink-muted">
            {contact.responseTime}, {how}. Keep this reference in case you need to follow up.
          </p>
        </div>
      </div>

      <p className="mt-6 rounded-2xl border border-ocean-200 bg-ocean-50 px-5 py-4 text-sm text-ocean-900">
        Reference <span className="font-semibold tracking-wide text-ocean-950">{reference}</span>
      </p>

      <div className="mt-6 flex flex-col gap-3 border-t border-ocean-100 pt-6 sm:flex-row">
        <a href={followUp} target="_blank" rel="noreferrer" className="glass-white-button inline-flex items-center justify-center gap-2 rounded-full px-6 py-3.5 text-sm font-semibold">
          <MessageCircle className="h-4 w-4" aria-hidden="true" />
          Follow up on WhatsApp
          <span className="sr-only">(opens in a new tab)</span>
        </a>
        <a href={`tel:${contact.phone}`} className="inline-flex items-center justify-center gap-2 rounded-full px-4 py-3.5 text-sm font-semibold text-ocean-800 hover:text-ocean-950">
          <Phone className="h-4 w-4" aria-hidden="true" />
          Call {contact.phoneDisplay}
        </a>
      </div>
    </div>
  );
}
