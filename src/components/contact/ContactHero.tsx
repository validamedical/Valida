"use client";

import Image from "next/image";
import Link from "next/link";
import { Clock, Mail, MessageCircle, Phone, Siren } from "lucide-react";
import { useEffect, useState } from "react";
import { contactAnchor, whatsappUrl } from "@/components/contact/contactData";
import { siteConfig } from "@/config/site";

const { contact } = siteConfig;

const ROTATE_MS = 4500;

const services = [
  {
    name: "Cardiopulmonary physiotherapy",
    text: "Rehabilitation, airway clearance and breathing retraining.",
    image: "/services/cardiopulmonary-physiotherapy.png",
    alt: "Physiotherapist guiding a patient through a seated resistance exercise in a bright rehabilitation room",
  },
  {
    name: "Clinical assessments",
    text: "Sleep, lung function and point-of-care testing.",
    image: "/services/clinical-assessment.png",
    alt: "Clinician checking a patient's fingertip with a pulse oximeter during a calm assessment",
  },
  {
    name: "Equipment setup and support",
    text: "CPAP, oxygen and home equipment, set up and explained.",
    image: "/services/equipment-support.png",
    alt: "Care specialist showing a patient and caregiver how to connect a CPAP mask at home",
  },
  {
    name: "Professional training",
    text: "Practical workshops for clinical and care teams.",
    image: "/services/professional-training.png",
    alt: "Healthcare professionals learning together around respiratory therapy equipment",
  },
];

const quickLinks = [
  { label: "Call", href: `tel:${contact.phone}`, icon: Phone, external: false },
  { label: "WhatsApp", href: whatsappUrl, icon: MessageCircle, external: true },
  { label: "Email", href: `mailto:${contact.email}`, icon: Mail, external: false },
];

export function ContactHero() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);

  // Rotate through the services; pause on hover or focus, and never move for reduced-motion users.
  useEffect(() => {
    if (paused) return;
    const timer = window.setInterval(() => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      setActive((current) => (current + 1) % services.length);
    }, ROTATE_MS);
    return () => window.clearInterval(timer);
  }, [paused]);

  const current = services[active];

  return (
    <section aria-labelledby="contact-heading" className="relative isolate overflow-hidden bg-[#0f2f4a] text-white">
      <div className="absolute inset-0 -z-10" aria-hidden="true">
        <div className="absolute -left-32 -top-40 h-[520px] w-[520px] rounded-full bg-[#2d7fd8]/35 blur-3xl" />
        <div className="absolute -right-24 bottom-0 h-[420px] w-[420px] rounded-full bg-[#4d9be8]/20 blur-3xl" />
      </div>

      <div className="border-b border-white/10 bg-black/20">
        <p className="mx-auto flex max-w-7xl items-center justify-center gap-3 px-6 py-3.5 text-center text-sm text-white/85 sm:px-10 lg:px-12">
          <Siren className="mt-0.5 h-4 w-4 shrink-0 text-[#b6d9ff] sm:mt-0" aria-hidden="true" />
          <span>
            <strong className="font-semibold text-white">Medical emergency?</strong> Call 999 or 112, or go to the nearest emergency department.
          </span>
        </p>
      </div>

      <div
        className="mx-auto grid max-w-7xl items-center gap-12 px-6 pb-40 pt-14 sm:px-10 sm:pt-20 lg:grid-cols-12 lg:gap-12 lg:px-12 lg:pb-48 lg:pt-20"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onFocus={() => setPaused(true)}
        onBlur={() => setPaused(false)}
      >
        <div className="lg:col-span-6">
          <h1 id="contact-heading" className="text-4xl font-semibold leading-[1.08] tracking-tight sm:text-5xl lg:text-[3.4rem]">
            <span className="sr-only">Let&apos;s talk about your next step</span>
            <span aria-hidden="true">
              Let&apos;s talk about your
              {/* All phrases share one grid cell, so the heading keeps the height of the longest one. */}
              <span className="mt-1 grid font-display text-[2.6rem] font-normal italic leading-[1.05] text-[#b6d9ff] sm:text-[3.4rem] lg:text-[3.2rem] xl:text-[3.6rem]">
                {services.map((service, index) => (
                  <span
                    key={service.name}
                    className={`col-start-1 row-start-1 transition-all duration-700 ease-out motion-reduce:transition-none ${
                      index === active ? "translate-y-0 opacity-100 blur-0" : "translate-y-4 opacity-0 blur-sm"
                    }`}
                  >
                    {service.name.toLowerCase()}.
                  </span>
                ))}
              </span>
            </span>
          </h1>

          <p className="mt-6 max-w-lg text-[15px] leading-7 text-white/75">
            Tell us what you need and the right person on our team will come back to you about appointments, referrals, equipment or training.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <a href={`#${contactAnchor}`} className="glass-blue-button inline-flex items-center justify-center rounded-full px-6 py-3.5 text-sm font-semibold">
              Send an enquiry
            </a>
            {quickLinks.map(({ label, href, icon: Icon, external }) => (
              <a
                key={label}
                href={href}
                {...(external ? { target: "_blank", rel: "noreferrer" } : {})}
                className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-white/20"
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
                {label}
                {external ? <span className="sr-only">(opens in a new tab)</span> : null}
              </a>
            ))}
          </div>

          <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-sm text-white/65">
            <Link href="/services" className="underline decoration-white/30 underline-offset-4 transition hover:text-white">
              Explore services
            </Link>
            <Link href="/products" className="underline decoration-white/30 underline-offset-4 transition hover:text-white">
              Browse equipment
            </Link>
            <Link href="/refer-patient" className="underline decoration-white/30 underline-offset-4 transition hover:text-white">
              Refer a patient
            </Link>
          </div>

          <p className="mt-7 flex items-center gap-2.5 text-sm text-white/70">
            <Clock className="h-4 w-4 text-[#b6d9ff]" aria-hidden="true" />
            {contact.hours} &middot; {contact.responseTime.toLowerCase()}
          </p>
        </div>

        <div className="lg:col-span-6">
          <div className="relative aspect-[4/3] overflow-hidden rounded-[28px] border border-white/15 bg-[#143b5b] shadow-[0_30px_80px_rgba(0,0,0,0.35)]">
            {services.map((service, index) => (
              <Image
                key={service.image}
                src={service.image}
                alt={service.alt}
                fill
                sizes="(min-width: 1024px) 580px, 100vw"
                preload={index === 0}
                aria-hidden={index !== active}
                className={`object-cover transition-[opacity,transform] duration-[1200ms] ease-out motion-reduce:transition-none ${
                  index === active ? "scale-100 opacity-100" : "scale-105 opacity-0"
                }`}
              />
            ))}
            <div className="absolute inset-0 bg-gradient-to-t from-[#0b2236]/90 via-[#0b2236]/10 to-transparent" aria-hidden="true" />

            <div className="absolute inset-x-0 bottom-0 p-5 sm:p-7">
              <p className="text-base font-semibold sm:text-lg">
                {current.name}
              </p>
              <p className="mt-1 text-sm text-white/75">{current.text}</p>

              <div className="mt-5 flex gap-2" role="group" aria-label="Choose a service">
                {services.map((service, index) => (
                  <button
                    key={service.name}
                    type="button"
                    onClick={() => setActive(index)}
                    aria-label={service.name}
                    aria-pressed={index === active}
                    className="group flex-1 py-2"
                  >
                    <span
                      className={`block h-1 rounded-full transition-colors ${index === active ? "bg-white" : "bg-white/30 group-hover:bg-white/60"}`}
                    />
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
