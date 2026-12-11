import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CalendarCheck, Clock, ClipboardPlus, GraduationCap, Mail, MapPin, MessageCircle, Package, Phone } from "lucide-react";
import { siteConfig } from "@/config/site";

const { phone, phoneDisplay, email, whatsapp, hours } = siteConfig.contact;
const { suite, building, street } = siteConfig.location;

const routes = [
  { label: "Book an appointment", hint: "Assessments, equipment setup and reviews", href: "/contact?topic=appointment#enquiry", icon: CalendarCheck },
  { label: "Refer a patient", hint: "For clinicians, hospitals and caregivers", href: "/refer-patient", icon: ClipboardPlus },
  { label: "Order or hire equipment", hint: "Quotes, purchases and hire terms", href: "/contact?topic=order#enquiry", icon: Package },
  { label: "Train your team", hint: "Practical sessions for care teams", href: "/contact?topic=training#enquiry", icon: GraduationCap },
];

const linkGroups = [
  {
    title: "Explore",
    links: [
      { label: "Home", href: "/" },
      { label: "Services", href: "/services" },
      { label: "Products", href: "/products" },
      { label: "Publications", href: "/publications" },
      { label: "Your order", href: "/order" },
      { label: "Your account and orders", href: "/account" },
    ],
  },
  {
    title: "Talk to us",
    links: [
      { label: "Contact page", href: "/contact" },
      { label: "Call us", href: `tel:${phone}` },
      { label: "WhatsApp", href: `https://wa.me/${whatsapp}` },
      { label: "Email us", href: `mailto:${email}` },
    ],
  },
];

export function Footer() {
  return (
    <footer className="relative mt-auto overflow-hidden bg-gradient-to-b from-[#174a7a] to-[#0f3558] text-white">
      <div aria-hidden="true" className="h-[3px] bg-gradient-to-r from-ocean-700 via-[#b6d9ff] to-ocean-700" />

      {/* Soft light and a faint logo mark, in the same blue family as the homepage hero. */}
      <div aria-hidden="true" className="pointer-events-none absolute -left-32 -top-24 h-96 w-96 rounded-full bg-[#2d7fd8]/30 blur-3xl" />
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-40 right-1/4 h-96 w-96 rounded-full bg-[#b6d9ff]/10 blur-3xl" />
      <Image
        src="/logo-mark.svg"
        alt=""
        width={420}
        height={360}
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 -right-20 h-auto w-80 opacity-[0.07] brightness-0 invert lg:w-[420px]"
      />

      <div className="relative mx-auto grid w-full max-w-7xl gap-12 px-6 pb-12 pt-14 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_0.85fr] lg:gap-0 lg:px-10 lg:pb-16 lg:pt-16">
        {/* Brand and contact */}
        <div className="lg:border-r lg:border-white/15 lg:pr-10">
          <Link href="/" aria-label={`${siteConfig.name} home`} className="flex items-center gap-4">
            <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-white shadow-[0_8px_24px_rgb(5_20_35/0.3)]">
              <Image src="/logo-mark.svg" alt="" width={42} height={36} className="h-auto w-[42px]" />
            </span>
            <span className="block font-display text-[2rem] font-normal italic leading-none tracking-[-0.02em] text-white">{siteConfig.name}</span>
          </Link>
          <p className="mt-5 max-w-sm text-sm leading-6 text-white/75">
            Rehabilitation, clinical assessments and dependable equipment, with one team that stays with you{" "}
            <span className="font-display text-base italic text-[#b6d9ff]">from first visit to follow-up.</span>
          </p>

          <ul className="mt-7 space-y-3 text-sm">
            <li>
              <a href={`tel:${phone}`} className="inline-flex items-center gap-3 text-white transition-colors hover:text-[#b6d9ff]">
                <Phone size={16} strokeWidth={1.8} className="shrink-0 text-[#b6d9ff]" aria-hidden="true" />
                {phoneDisplay}
              </a>
            </li>
            <li>
              <a href={`mailto:${email}`} className="inline-flex items-center gap-3 break-all text-white transition-colors hover:text-[#b6d9ff]">
                <Mail size={16} strokeWidth={1.8} className="shrink-0 text-[#b6d9ff]" aria-hidden="true" />
                {email}
              </a>
            </li>
            <li className="flex items-start gap-3 text-white/75">
              <MapPin size={16} strokeWidth={1.8} className="mt-0.5 shrink-0 text-[#b6d9ff]" aria-hidden="true" />
              <span>
                {suite}, {building}, {street}, Parklands
              </span>
            </li>
            <li className="flex items-center gap-3 text-white/75">
              <Clock size={16} strokeWidth={1.8} className="shrink-0 text-[#b6d9ff]" aria-hidden="true" />
              {hours}
            </li>
          </ul>

          <a
            href={`https://wa.me/${whatsapp}`}
            className="mt-7 inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-2.5 text-sm font-semibold text-white backdrop-blur-md transition-colors hover:border-white/50 hover:bg-white/20"
          >
            <MessageCircle size={16} strokeWidth={1.8} aria-hidden="true" />
            Message us on WhatsApp
          </a>
        </div>

        {/* Enquiry routes */}
        <div className="lg:px-10">
          <p className="text-lg font-semibold">
            How can we <span className="font-display font-normal italic text-[#b6d9ff]">help?</span>
          </p>
          <p className="mt-1.5 text-xs leading-5 text-white/70">Choose what you need, so your enquiry reaches the right team.</p>
          <ul className="mt-5 divide-y divide-white/10 border-y border-white/10">
            {routes.map(({ label, hint, href, icon: Icon }) => (
              <li key={label}>
                <Link href={href} className="group flex items-center gap-3.5 py-3.5">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-ocean-800 transition-transform group-hover:scale-105">
                    <Icon size={16} strokeWidth={1.8} aria-hidden="true" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-medium text-white">{label}</span>
                    <span className="block text-xs leading-5 text-white/65">{hint}</span>
                  </span>
                  <ArrowRight size={16} strokeWidth={1.8} className="shrink-0 text-white/50 transition-transform group-hover:translate-x-0.5 group-hover:text-white" aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Link columns */}
        <div className="grid grid-cols-2 gap-8 md:col-span-2 md:max-w-md lg:col-span-1 lg:max-w-none lg:pl-16">
          {linkGroups.map((group) => (
            <nav key={group.title} aria-label={`Footer: ${group.title.toLowerCase()}`}>
              <p className="text-sm font-semibold text-white">{group.title}</p>
              <ul className="mt-5 space-y-3.5 text-sm">
                {group.links.map((link) => (
                  <li key={link.label}>
                    <Link href={link.href} className="text-white/70 transition-colors hover:text-white">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
      </div>

      <div className="relative border-t border-white/10">
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-2 px-6 py-5 text-xs text-white/60 sm:flex-row sm:items-center sm:justify-between lg:px-10">
          <p>
            &copy; {new Date().getFullYear()} {siteConfig.name}. All rights reserved.
          </p>
          <p>Care, equipment and support in Parklands, Nairobi.</p>
        </div>
      </div>
    </footer>
  );
}
