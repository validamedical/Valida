import Link from "next/link";
import { ArrowDownRight, Check, Clock, Phone, Timer } from "lucide-react";
import { referralFormAnchor } from "@/components/referrals/referralContent";
import { siteConfig } from "@/config/site";

const { contact } = siteConfig;

const haveReady = [
  "Your name, phone and organisation",
  "The patient's initials, age and town",
  "The service you are requesting",
  "When support is needed, and any discharge date",
];

const facts = [
  { icon: Timer, text: contact.responseTime },
  { icon: Clock, text: `Open ${contact.hoursShort}` },
];

export function ReferralHero() {
  return (
    <section aria-labelledby="referral-heading" className="relative isolate overflow-hidden bg-[#0f2f4a] text-white">
      <div className="absolute inset-0 -z-10" aria-hidden="true">
        <div className="absolute -left-40 -top-40 h-[560px] w-[560px] rounded-full bg-[#2d7fd8]/35 blur-3xl" />
        <div className="absolute -bottom-48 right-0 h-[460px] w-[460px] rounded-full bg-[#4d9be8]/20 blur-3xl" />
      </div>

      <div className="mx-auto grid max-w-7xl items-center gap-10 px-6 pb-40 pt-14 sm:px-10 sm:pt-16 lg:grid-cols-12 lg:gap-14 lg:px-12 lg:pb-48 lg:pt-20">
        <div className="lg:col-span-7">
          <h1 id="referral-heading" className="text-4xl font-semibold leading-[1.08] tracking-tight sm:text-5xl lg:text-[3.4rem]">
            Refer a patient to <span className="font-display font-normal italic text-[#b6d9ff]">Valida Medical.</span>
          </h1>
          <p className="mt-6 max-w-xl text-[15px] leading-7 text-white/75">
            For hospitals, doctors, home-care teams and family caregivers arranging physiotherapy, a clinical assessment or equipment support for
            someone in their care. Tell us the essentials and we will call you to agree the next step.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link href={`#${referralFormAnchor}`} className="glass-blue-button inline-flex items-center justify-center gap-2 rounded-full px-6 py-3.5 text-sm font-semibold">
              Start a referral
              <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <a
              href={`tel:${contact.phone}`}
              className="inline-flex items-center justify-center gap-2 rounded-full border border-white/20 bg-white/10 px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-white/20"
            >
              <Phone className="h-4 w-4" aria-hidden="true" />
              Urgent? Call {contact.phoneDisplay}
            </a>
          </div>

          <p className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-white/60">
            Looking for the right route first?
            <Link href="/services" className="font-semibold text-white underline decoration-[#b6d9ff]/60 underline-offset-4 transition hover:text-[#b6d9ff]">
              View services
            </Link>
            <span aria-hidden="true">·</span>
            <Link href="/products" className="font-semibold text-white underline decoration-[#b6d9ff]/60 underline-offset-4 transition hover:text-[#b6d9ff]">
              Browse equipment
            </Link>
          </p>

          <ul className="mt-9 flex flex-wrap gap-x-6 gap-y-3 text-sm text-white/75">
            {facts.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-2">
                <Icon className="h-4 w-4 text-[#70b4f2]" aria-hidden="true" />
                {text}
              </li>
            ))}
          </ul>
        </div>

        <div className="lg:col-span-5">
          <div className="rounded-[28px] border border-white/15 bg-white/[0.07] p-7 shadow-[0_30px_80px_rgba(0,0,0,0.25)] backdrop-blur-sm sm:p-8">
            <h2 className="text-xl font-semibold">
              Have these <span className="font-display font-normal italic text-[#b6d9ff]">ready</span>
            </h2>
            <p className="mt-2 text-sm leading-6 text-white/65">It takes about three minutes.</p>
            <ul className="mt-6 space-y-3.5">
              {haveReady.map((item) => (
                <li key={item} className="flex items-start gap-3 text-[15px] leading-6">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#b6d9ff] text-[#0f2f4a]" aria-hidden="true">
                    <Check className="h-3 w-3" strokeWidth={3} />
                  </span>
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
