"use client";

import { CheckCircle2, Mail, MessageCircle, PencilLine } from "lucide-react";
import { useEffect, useRef } from "react";
import { siteConfig } from "@/config/site";

const { contact } = siteConfig;

type Props = {
  subject: string;
  body: string;
  /** Why the enquiry is being handed over, e.g. when online sending failed. */
  notice?: string;
  onEdit: () => void;
};

/**
 * Shown when an enquiry could not be sent online: it is handed to WhatsApp or email,
 * prefilled, so nothing is lost.
 */
export function ContactFormReady({ subject, body, notice, onEdit }: Props) {
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    headingRef.current?.focus();
  }, []);

  const whatsappHref = `https://wa.me/${contact.whatsapp}?text=${encodeURIComponent(`${subject}\n\n${body}`)}`;
  const mailHref = `mailto:${contact.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

  return (
    <div>
      <div className="flex items-start gap-4">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-ocean-100 text-ocean-700" aria-hidden="true">
          <CheckCircle2 className="h-6 w-6" />
        </span>
        <div>
          <h3 ref={headingRef} tabIndex={-1} className="text-base font-semibold text-ocean-950 outline-none">
            One last step: choose how to send it
          </h3>
          <p className="mt-1 text-sm leading-6 text-ink-muted">
            {notice ? `${notice} ` : ""}Your enquiry is filled in and ready to send another way. Both options reach the same team. {contact.responseTime}.
          </p>
        </div>
      </div>

      <pre className="mt-6 max-h-72 overflow-auto whitespace-pre-wrap rounded-2xl border border-ocean-200 bg-ocean-50 p-5 font-sans text-sm leading-6 text-ocean-900">{body}</pre>

      <div className="mt-6 flex flex-col gap-3 border-t border-ocean-100 pt-6 sm:flex-row sm:items-center">
        <a href={whatsappHref} target="_blank" rel="noreferrer" className="glass-blue-button inline-flex items-center justify-center gap-2 rounded-full px-6 py-3.5 text-sm font-semibold">
          <MessageCircle className="h-4 w-4" aria-hidden="true" />
          Send on WhatsApp
          <span className="sr-only">(opens in a new tab)</span>
        </a>
        <a href={mailHref} className="glass-white-button inline-flex items-center justify-center gap-2 rounded-full px-6 py-3.5 text-sm font-semibold">
          <Mail className="h-4 w-4" aria-hidden="true" />
          Send by email
        </a>
        <button type="button" onClick={onEdit} className="inline-flex items-center justify-center gap-2 rounded-full px-4 py-3.5 text-sm font-semibold text-ocean-700 hover:text-ocean-950 sm:ml-auto">
          <PencilLine className="h-4 w-4" aria-hidden="true" />
          Edit details
        </button>
      </div>
    </div>
  );
}
