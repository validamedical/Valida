import Image from "next/image";
import { ArrowUpRight, Mail, MessageCircle, Phone } from "lucide-react";
import { whatsappUrl } from "@/components/contact/contactData";
import { siteConfig } from "@/config/site";

const { contact } = siteConfig;

const channels = [
  { label: "Call the team", value: contact.phoneDisplay, href: `tel:${contact.phone}`, icon: Phone, external: false },
  { label: "WhatsApp", value: contact.phoneDisplay, href: whatsappUrl, icon: MessageCircle, external: true },
  { label: "Email", value: contact.email, href: `mailto:${contact.email}`, icon: Mail, external: false },
];

export function ReferralDeskPanel() {
  return (
    <aside aria-labelledby="referral-desk-heading" className="relative isolate overflow-hidden rounded-[28px] bg-[#143b5b] p-7 text-white shadow-[0_30px_80px_rgba(15,47,74,0.2)] sm:p-9">
      <div className="absolute -right-24 -top-24 -z-10 h-72 w-72 rounded-full bg-[#2d7fd8]/40 blur-3xl" aria-hidden="true" />
      <Image src="/logo-mark.svg" alt="" width={320} height={274} className="pointer-events-none absolute -bottom-16 -right-16 -z-10 h-auto w-72 opacity-[0.07] brightness-0 invert" aria-hidden="true" />

      <h2 id="referral-desk-heading" className="text-2xl font-semibold leading-snug">
        Urgent referral?
        <span className="block font-display font-normal italic text-[#b6d9ff]">Call us, {contact.hoursShort}.</span>
      </h2>
      <p className="mt-3 text-sm leading-6 text-white/70">For a discharge today or tomorrow, phone the team as well as sending the form.</p>

      <ul className="mt-7 space-y-3">
        {channels.map(({ label, value, href, icon: Icon, external }) => (
          <li key={label}>
            <a
              href={href}
              {...(external ? { target: "_blank", rel: "noreferrer" } : {})}
              className="group flex items-center gap-4 rounded-2xl border border-white/10 bg-white/[0.07] p-3.5 transition hover:border-white/25 hover:bg-white/[0.12]"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-ocean-800" aria-hidden="true">
                <Icon className="h-[18px] w-[18px]" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-xs text-white/60">{label}</span>
                <span className="mt-0.5 block truncate text-sm font-semibold">{value}</span>
              </span>
              <ArrowUpRight className="h-4 w-4 shrink-0 text-white/50 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-white motion-reduce:transition-none" aria-hidden="true" />
              {external ? <span className="sr-only">(opens in a new tab)</span> : null}
            </a>
          </li>
        ))}
      </ul>
    </aside>
  );
}
