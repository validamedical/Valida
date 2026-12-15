import Image from "next/image";
import { ArrowUpRight, Clock, Mail, MapPin, MessageCircle, Phone, ShieldCheck, Timer } from "lucide-react";
import { whatsappUrl } from "@/components/contact/contactData";
import { siteConfig } from "@/config/site";

const { contact, location } = siteConfig;

const channels = [
  { label: "Call us", value: contact.phoneDisplay, href: `tel:${contact.phone}`, icon: Phone, external: false },
  { label: "WhatsApp", value: contact.phoneDisplay, href: whatsappUrl, icon: MessageCircle, external: true },
  { label: "Email", value: contact.email, href: `mailto:${contact.email}`, icon: Mail, external: false },
];

const facts = [
  { label: "Opening hours", value: contact.hours, icon: Clock },
  { label: "Response time", value: contact.responseTime, icon: Timer },
  { label: "Find us", value: `${location.suite}, ${location.building}, ${location.street}`, icon: MapPin },
];

export function ContactDeskPanel() {
  return (
    <aside aria-labelledby="desk-heading" className="relative isolate flex flex-col overflow-hidden rounded-[28px] bg-[#143b5b] p-7 text-white shadow-[0_30px_80px_rgba(15,47,74,0.2)] sm:p-9">
      <div className="absolute -right-24 -top-24 -z-10 h-72 w-72 rounded-full bg-[#2d7fd8]/40 blur-3xl" aria-hidden="true" />
      <Image src="/logo-mark.svg" alt="" width={320} height={274} className="pointer-events-none absolute -bottom-16 -right-16 -z-10 h-auto w-72 opacity-[0.07] brightness-0 invert" aria-hidden="true" />

      <h2 id="desk-heading" className="text-2xl font-semibold leading-snug">
        Prefer to talk?<span className="block font-display font-normal italic text-[#b6d9ff]">We&apos;re here {contact.hoursShort}.</span>
      </h2>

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

      <dl className="mt-8 space-y-5 border-t border-white/10 pt-7">
        {facts.map(({ label, value, icon: Icon }) => (
          <div key={label} className="flex gap-3.5">
            <Icon className="mt-0.5 h-[18px] w-[18px] shrink-0 text-[#70b4f2]" aria-hidden="true" />
            <div>
              <dt className="text-sm font-semibold">{label}</dt>
              <dd className="mt-0.5 text-sm leading-6 text-white/70">{value}</dd>
            </div>
          </div>
        ))}
      </dl>

      <p className="mt-8 flex gap-3 rounded-2xl bg-black/15 p-4 text-sm leading-6 text-white/75">
        <ShieldCheck className="mt-0.5 h-[18px] w-[18px] shrink-0 text-[#70b4f2]" aria-hidden="true" />
        We only use your details to reply. Clinical documents are shared separately and securely.
      </p>
    </aside>
  );
}
