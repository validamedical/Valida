"use client";

import { Check, Clock3, Copy, Mail, Phone } from "lucide-react";
import { useEffect, useState } from "react";

const phoneNumber = "+254184752651";
const phoneDisplay = "+254 184 752651";
const emailAddress = "enquiries@validamed.co.ke";

type CopyTarget = "phone" | "email";

export function HeaderUtilityBar() {
  const [copied, setCopied] = useState<CopyTarget | null>(null);
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    const updateTime = () => setNow(new Date());
    updateTime();

    const interval = window.setInterval(updateTime, 1000);
    return () => window.clearInterval(interval);
  }, []);

  const copyContact = async (value: string, target: CopyTarget) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(target);
      window.setTimeout(() => {
        setCopied((current) => (current === target ? null : current));
      }, 1800);
    } catch {
      setCopied(null);
    }
  };

  const localTime = now
    ? `${new Intl.DateTimeFormat("en-KE", {
        timeZone: "Africa/Nairobi",
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: true,
      }).format(now)} EAT`
    : "Loading local time";

  return (
    <div className="border-b border-ocean-200 bg-ocean-100">
      <div className="mx-auto flex w-full max-w-7xl flex-wrap items-center justify-center gap-x-3 gap-y-0.5 px-2 py-1.5 text-[10px] leading-4 text-ink-muted sm:gap-x-4 sm:px-6 sm:py-2 sm:text-[11px] lg:px-10">
        <span className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap">
          <Phone size={13} strokeWidth={1.8} aria-hidden="true" />
          <a href={`tel:${phoneNumber}`} className="transition-colors hover:text-ocean-950">
            24/7 · {phoneDisplay}
          </a>
          <button
            type="button"
            onClick={() => void copyContact(phoneDisplay, "phone")}
            aria-label="Copy phone number"
            title="Copy phone number"
            className="rounded p-0.5 transition-colors hover:bg-ocean-100 hover:text-ocean-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ocean-500"
          >
            {copied === "phone" ? <Check size={13} strokeWidth={2} aria-hidden="true" /> : <Copy size={13} strokeWidth={1.8} aria-hidden="true" />}
          </button>
        </span>

        <span className="hidden h-3 w-px shrink-0 bg-ocean-200 sm:block" aria-hidden="true" />

        <span className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap">
          <Mail size={13} strokeWidth={1.8} aria-hidden="true" />
          <a href={`mailto:${emailAddress}`} className="transition-colors hover:text-ocean-950">
            {emailAddress}
          </a>
          <button
            type="button"
            onClick={() => void copyContact(emailAddress, "email")}
            aria-label="Copy email address"
            title="Copy email address"
            className="rounded p-0.5 transition-colors hover:bg-ocean-100 hover:text-ocean-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ocean-500"
          >
            {copied === "email" ? <Check size={13} strokeWidth={2} aria-hidden="true" /> : <Copy size={13} strokeWidth={1.8} aria-hidden="true" />}
          </button>
        </span>

        <span className="hidden h-3 w-px shrink-0 bg-ocean-200 sm:block" aria-hidden="true" />

        <span className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap" aria-live="polite">
          <Clock3 size={13} strokeWidth={1.8} aria-hidden="true" />
          {localTime}
        </span>
      </div>
    </div>
  );
}

