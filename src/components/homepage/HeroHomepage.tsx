import Image from "next/image";
import Link from "next/link";
import { Activity, ArrowRight, ArrowUpRight, BedDouble, ClipboardCheck, Dumbbell } from "lucide-react";

/** The four starting points under the hero (original wording and links). */
const highlights = [
  {
    href: "/services#cardiopulmonary-physiotherapy",
    icon: Activity,
    title: "Cardiopulmonary physiotherapy",
    text: "Cardiopulmonary physiotherapy and clinical support that makes progress feel manageable.",
  },
  { href: "/products", icon: Dumbbell, title: "Physiotherapy equipment", text: "Reliable tools for clinics, teams and home programmes." },
  { href: "/products", icon: BedDouble, title: "Care equipment and supplies", text: "Practical support for safer, more comfortable care." },
  { href: "/refer-patient", icon: ClipboardCheck, title: "Clinical referral support", text: "A dependable handover from recommendation to follow-up." },
];

/** Fade-and-rise on first paint; stagger with a transition delay. */
const rise = "transition duration-700 ease-out starting:translate-y-4 starting:opacity-0";

export function HeroHomepage() {
  return (
    <section aria-labelledby="hero-heading" className="relative isolate overflow-hidden bg-[#1d5b97]">
      {/*
        Phones and tablets: the photo is its own band above the text, cropped to keep both people in view.
        Laptops and up: the photo fills the hero. It is mirrored so the people sit on the right and the text
        reads over the open side of the room. The focal point is set before mirroring (0% = the people's side).
      */}
      <div className="relative aspect-[5/4] max-h-[56svh] w-full sm:aspect-[16/9] lg:absolute lg:inset-0 lg:aspect-auto lg:max-h-none">
        <Image
          src="/hero-care-showcase.png"
          alt="Clinician supporting a patient during rehabilitation beside physiotherapy equipment and a prepared care bed"
          fill
          preload
          sizes="100vw"
          className="-scale-x-100 object-cover object-[0%_30%]"
        />
        <div className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-b from-transparent via-[#1d5b97]/55 to-[#1d5b97] lg:hidden" aria-hidden="true" />
        <div className="absolute inset-0 hidden bg-gradient-to-r from-[#1a5590]/95 via-[#1d5b97]/55 to-[#1d5b97]/0 lg:block" aria-hidden="true" />
        <div className="absolute inset-x-0 bottom-0 hidden h-1/2 bg-gradient-to-t from-[#1d5b97]/90 via-[#1d5b97]/30 to-transparent lg:block" aria-hidden="true" />
      </div>

      {/* Soft light behind the headline. */}
      <div className="pointer-events-none absolute -left-40 top-1/3 hidden h-[28rem] w-[28rem] rounded-full bg-[#4d9be8]/35 blur-3xl lg:block" aria-hidden="true" />

      <div className="relative mx-auto -mt-14 flex max-w-[1520px] flex-col px-5 pb-6 sm:-mt-24 sm:px-8 sm:pb-8 lg:mt-0 lg:min-h-[calc(100svh-123px)] lg:px-12 lg:pb-10 lg:pt-12">
        <div className="flex flex-1 items-center pb-8 lg:py-12">
          <div className="max-w-2xl text-white">
            <h1 id="hero-heading" className={`${rise} max-w-xl text-[2.4rem] font-semibold leading-[1.04] tracking-tight sm:text-6xl lg:text-[4rem] xl:text-[4.4rem]`}>
              Better care starts with a clear{" "}
              <span className="relative inline-block whitespace-nowrap font-display font-normal italic text-[#b6d9ff]">
                next step.
                {/* A heartbeat line traces itself under the accent words. */}
                <svg aria-hidden="true" viewBox="0 0 240 24" preserveAspectRatio="none" className="absolute -bottom-2 left-0 h-4 w-full overflow-visible sm:-bottom-3 sm:h-5">
                  <path
                    d="M0 14 H84 L94 14 L102 3 L112 22 L120 10 L126 14 H240"
                    pathLength={1}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeDasharray="1"
                    className="drop-shadow-[0_0_6px_rgb(182_217_255/0.8)] motion-safe:animate-[hero-trace_4.5s_ease-in-out_infinite]"
                  />
                </svg>
              </span>
            </h1>

            <p className={`${rise} mt-7 max-w-lg text-[15px] leading-7 text-white/85 [transition-delay:200ms]`}>
              Rehabilitation, clinical assessments and dependable equipment, brought together by one team that stays with you from the first visit to follow-up.
            </p>

            <div className={`${rise} mt-8 flex flex-nowrap gap-2 [transition-delay:300ms] sm:items-center sm:gap-3`}>
              <Link href="/services" className="glass-blue-button group inline-flex min-w-0 flex-1 items-center justify-center gap-1 whitespace-nowrap px-1 py-2.5 text-[11px] font-semibold sm:flex-none sm:gap-2 sm:px-5 sm:py-3 sm:text-sm">
                Our services
                <ArrowRight className="hidden h-4 w-4 transition-transform group-hover:translate-x-0.5 sm:block" aria-hidden="true" />
              </Link>
              <Link href="/products" className="glass-white-button inline-flex min-w-0 flex-1 items-center justify-center whitespace-nowrap px-1 py-2.5 text-[11px] font-semibold sm:flex-none sm:px-5 sm:py-3 sm:text-sm">
                View products
              </Link>
              <Link href="/contact" className="glass-white-button inline-flex min-w-0 flex-1 items-center justify-center whitespace-nowrap px-1 py-2.5 text-[11px] font-semibold sm:ml-2 sm:flex-none sm:px-5 sm:py-3 sm:text-sm">
                Get in touch
              </Link>
            </div>
          </div>
        </div>

        <nav aria-label="Where to start" className={`${rise} [transition-delay:450ms]`}>
          <ul className="grid grid-cols-2 gap-2 sm:gap-3 xl:grid-cols-4">
            {highlights.map(({ href, icon: Icon, title, text }) => (
              <li key={title} className="flex">
                <Link
                  href={href}
                  className="group relative flex w-full flex-col items-start gap-2 rounded-[16px] border border-white/15 bg-white/10 p-2.5 text-white transition-colors hover:border-white/40 hover:bg-white/20 sm:flex-row sm:gap-3 sm:p-3"
                >
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-white text-ocean-800 shadow-[0_8px_18px_rgb(12_45_85/0.2)] sm:h-10 sm:w-10">
                    <Icon className="h-4 w-4 sm:h-5 sm:w-5" aria-hidden="true" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-start justify-between gap-2">
                      <span className="text-[13px] font-semibold leading-4 sm:text-sm sm:leading-5">{title}</span>
                      <ArrowUpRight className="absolute right-2.5 top-2.5 h-3.5 w-3.5 shrink-0 text-white/60 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-white sm:static sm:mt-0.5 sm:h-4 sm:w-4" aria-hidden="true" />
                    </span>
                    <span className="mt-1 block text-[11px] leading-4 text-white/75 sm:text-xs sm:leading-5">{text}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </section>
  );
}
