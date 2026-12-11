import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Footprints, House, MessageCircleQuestion, Phone, Wrench } from "lucide-react";
import { serviceGroups } from "@/components/services/servicesData";
import { siteConfig } from "@/config/site";

const steps = [
  {
    icon: Footprints,
    title: "Build confidence with activity",
    text: "Talk through daily routines, questions and the activities you want to manage, with a practical support plan.",
  },
  {
    icon: House,
    title: "Make care easier at home",
    text: "Clear explanations, caregiver guidance and a simple way to keep track of what happens next.",
  },
  {
    icon: Wrench,
    title: "Use prescribed equipment with confidence",
    text: "Practical help with setup, orientation and follow-up for equipment already recommended to you.",
  },
];

const photo = serviceGroups[0];

export function HowWeHelpHomepage() {
  const { contact } = siteConfig;

  return (
    <section id="how-we-help" aria-labelledby="how-we-help-heading" className="bg-white">
      <div className="mx-auto max-w-7xl px-6 py-16 sm:px-10 lg:px-12 lg:py-24">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-center lg:gap-14">
          <div className="lg:col-span-5">
            <h2 id="how-we-help-heading" className="text-3xl font-semibold tracking-tight text-ocean-950 sm:text-4xl">
              Care that starts with what you need to do <span className="font-display font-normal italic text-ocean-700">next.</span>
            </h2>
            <p className="mt-4 text-[15px] leading-7 text-ink-muted">We begin with your goals, explain the next step plainly and make clear who will follow up.</p>

            <div className="relative mt-8 hidden aspect-[4/3] overflow-hidden rounded-[28px] bg-ocean-100 shadow-[0_24px_60px_rgba(15,47,74,0.14)] sm:block">
              <Image src={photo.image} alt={photo.imageAlt} fill sizes="(min-width: 1024px) 460px, 90vw" className="object-cover" />
              <p className="absolute bottom-4 left-4 right-4 rounded-2xl bg-white/95 px-4 py-3 text-sm font-semibold text-ocean-950 shadow-[0_10px_30px_rgba(15,47,74,0.18)] backdrop-blur sm:right-auto">
                You always know <span className="font-display font-normal italic text-ocean-700">who follows up.</span>
              </p>
            </div>
          </div>

          <ol className="grid gap-4 lg:col-span-7">
            {steps.map((step, index) => (
              <li key={step.title} className="group flex gap-4 rounded-[24px] border border-[#dbe4ee] bg-white p-5 shadow-[0_8px_24px_rgba(15,47,74,0.05)] transition-[border-color,box-shadow] hover:border-ocean-300 hover:shadow-[0_14px_34px_rgba(15,47,74,0.1)] sm:gap-5 sm:p-6">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-ocean-50 text-ocean-700 ring-1 ring-ocean-100 transition-colors group-hover:bg-ocean-700 group-hover:text-white">
                  <step.icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="font-display text-lg italic leading-none text-ocean-600" aria-hidden="true">
                    {String(index + 1).padStart(2, "0")}
                  </p>
                  <h3 className="mt-1.5 text-base font-semibold text-ocean-950 sm:text-lg">{step.title}</h3>
                  <p className="mt-1.5 text-sm leading-6 text-ink-muted">{step.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>

        <div id="contact" className="relative isolate mt-14 overflow-hidden rounded-[28px] bg-[#0f2f4a] p-6 text-white sm:p-10 lg:flex lg:items-center lg:justify-between lg:gap-10 lg:px-12">
          <div className="absolute -left-24 -top-24 -z-10 h-72 w-72 rounded-full bg-[#2b7fd6]/30 blur-3xl" aria-hidden="true" />
          <div className="absolute -bottom-24 right-10 -z-10 h-64 w-64 rounded-full bg-[#b6d9ff]/10 blur-3xl" aria-hidden="true" />

          <div className="flex gap-4 sm:gap-5">
            <span className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#b6d9ff]/15 text-[#b6d9ff] sm:flex">
              <MessageCircleQuestion className="h-6 w-6" aria-hidden="true" />
            </span>
            <div className="max-w-xl">
              <h3 className="text-2xl font-semibold leading-tight tracking-tight sm:text-3xl">
                Have a question about an assessment, referral or <span className="font-display font-normal italic text-[#b6d9ff]">device?</span>
              </h3>
              <p className="mt-3 text-sm leading-6 text-white/70 sm:text-[15px] sm:leading-7">Share what you already know, such as a referral or an equipment recommendation, and we will point you to the right route.</p>
            </div>
          </div>

          <div className="mt-7 flex flex-wrap gap-3 lg:mt-0 lg:shrink-0">
            <Link href="/contact" className="glass-blue-button inline-flex items-center gap-2 rounded-full px-6 py-3.5 text-sm font-semibold">
              Choose an enquiry route
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <a href={`tel:${contact.phone}`} className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-5 py-3.5 text-sm font-semibold transition hover:bg-white/20">
              <Phone className="h-4 w-4" aria-hidden="true" />
              Call us
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
