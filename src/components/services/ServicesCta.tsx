import Image from "next/image";
import Link from "next/link";
import { ArrowRight, MessageCircle, Phone } from "lucide-react";
import { contactAnchor, whatsappUrl } from "@/components/contact/contactData";
import { siteConfig } from "@/config/site";

const { contact } = siteConfig;

export function ServicesCta() {
  return (
    <section aria-labelledby="services-cta-heading" className="px-4 pb-20 pt-4 sm:px-10 lg:px-12 lg:pb-24">
      <div className="relative isolate mx-auto max-w-7xl overflow-hidden rounded-[32px] bg-[#143b5b] px-7 py-14 text-white sm:px-12 lg:px-16 lg:py-16">
        <div className="absolute -right-24 -top-24 -z-10 h-80 w-80 rounded-full bg-[#2d7fd8]/45 blur-3xl" aria-hidden="true" />
        <Image src="/logo-mark.svg" alt="" width={360} height={308} className="pointer-events-none absolute -bottom-20 right-6 -z-10 h-auto w-80 opacity-[0.07] brightness-0 invert" aria-hidden="true" />

        <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7">
            <h2 id="services-cta-heading" className="text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">
              Not sure which service you need? <span className="font-display font-normal italic text-[#b6d9ff]">Start with a conversation.</span>
            </h2>
            <p className="mt-5 max-w-xl text-[15px] leading-7 text-white/75">
              Share the referral, recommendation or equipment model you already have. We will guide you to the right next step. {contact.responseTime}.
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row lg:col-span-5 lg:flex-col lg:items-stretch">
            <Link href={{ pathname: "/contact", hash: contactAnchor }} className="group inline-flex items-center justify-center gap-2 rounded-full bg-white px-6 py-4 text-sm font-semibold text-ocean-800 transition hover:bg-ocean-100">
              Send an enquiry
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none" aria-hidden="true" />
            </Link>
            <Link href="/products" className="inline-flex items-center justify-center gap-2 rounded-full border border-white/25 px-6 py-4 text-sm font-semibold transition hover:bg-white/10">
              Browse equipment and supplies
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <div className="grid grid-cols-2 gap-3">
              <a href={`tel:${contact.phone}`} className="inline-flex items-center justify-center gap-2 rounded-full border border-white/25 px-5 py-4 text-sm font-semibold transition hover:bg-white/10">
                <Phone className="h-4 w-4" aria-hidden="true" />
                Call
              </a>
              <a href={whatsappUrl} target="_blank" rel="noreferrer" className="inline-flex items-center justify-center gap-2 rounded-full border border-white/25 px-5 py-4 text-sm font-semibold transition hover:bg-white/10">
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                WhatsApp
                <span className="sr-only">(opens in a new tab)</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
