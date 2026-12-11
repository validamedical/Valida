"use client";

import { CheckCircle2, Phone, RotateCcw } from "lucide-react";
import { referralNextSteps } from "@/components/referrals/referralContent";
import { siteConfig } from "@/config/site";

export function ReferralSent({ reference, urgent, onReset }: { reference: string; urgent: boolean; onReset: () => void }) {
  return (
    <div role="status" className="p-6 sm:p-10">
      <div className="flex items-start gap-4">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-ocean-100 text-ocean-700" aria-hidden="true">
          <CheckCircle2 className="h-6 w-6" />
        </span>
        <div>
          <h2 className="text-2xl font-semibold tracking-tight text-ocean-950 sm:text-3xl">
            Referral <span className="font-display font-normal italic text-ocean-700">received</span>
          </h2>
          <p className="mt-2 text-sm leading-6 text-ink-muted">It has gone to the Valida Medical team. Keep this reference in case you need to follow up.</p>
        </div>
      </div>

      <div className="mt-7 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#dbe4ee] bg-ocean-50 px-5 py-4">
        <span className="text-sm text-ink-muted">Your reference</span>
        <span className="font-mono text-lg font-semibold tracking-wide text-ocean-950">{reference}</span>
      </div>

      {urgent ? (
        <p className="mt-5 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-900">
          You marked this as urgent. Please call {siteConfig.contact.phoneDisplay} now and quote the reference above.
        </p>
      ) : null}

      <ol className="mt-8 space-y-4">
        {referralNextSteps.map((step, index) => (
          <li key={step.title} className="flex gap-4">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-ocean-200 bg-ocean-50 font-display text-[15px] italic text-ocean-700" aria-hidden="true">
              {index + 1}
            </span>
            <p className="pt-1 text-sm leading-6 text-ink-muted">
              <span className="font-semibold text-ocean-950">{step.title}.</span> {step.text}
            </p>
          </li>
        ))}
      </ol>

      <div className="mt-9 flex flex-wrap gap-3 border-t border-[#dbe4ee] pt-6">
        <a href={`tel:${siteConfig.contact.phone}`} className="glass-blue-button inline-flex items-center gap-2 rounded-full px-6 py-3.5 text-sm font-semibold">
          <Phone className="h-4 w-4" aria-hidden="true" />
          Call {siteConfig.contact.phoneDisplay}
        </a>
        <button type="button" onClick={onReset} className="glass-white-button inline-flex items-center gap-2 rounded-full px-6 py-3.5 text-sm font-semibold">
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          Refer another patient
        </button>
      </div>
    </div>
  );
}
