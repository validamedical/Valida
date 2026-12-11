import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Siren } from "lucide-react";
import { otherRoutes, referralNextSteps } from "@/components/referrals/referralContent";
import { serviceGroups } from "@/components/services/servicesData";

/** Shown below the form: what we take on, what happens next and other routes. */
export function ReferralGuide() {
  // Training is for care teams, not patients, so it is not a referral service.
  const referable = serviceGroups.filter((service) => service.id !== "professional-training");

  return (
    <section aria-labelledby="guide-heading" className="mx-auto grid max-w-7xl gap-14 px-6 py-16 sm:px-10 lg:grid-cols-12 lg:gap-16 lg:px-12 lg:py-24">
      <div className="lg:col-span-7">
        <h2 id="guide-heading" className="text-2xl font-semibold tracking-tight text-ocean-950 sm:text-3xl">
          Who you can <span className="font-display font-normal italic text-ocean-700">refer to us</span>
        </h2>
        <p className="mt-3 max-w-xl text-sm leading-6 text-ink-muted">
          Anyone who needs one of these services. If you are unsure whether we are the right fit, send the referral anyway and we will tell you
          honestly.
        </p>

        <ul className="mt-6 divide-y divide-[#dbe4ee] border-y border-[#dbe4ee]">
          {referable.map((service) => (
            <li key={service.id}>
              <Link href={`/services#${service.id}`} className="group flex items-center gap-4 py-4">
                <span className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-ocean-100">
                  <Image src={service.image} alt="" fill sizes="56px" className="object-cover transition-transform duration-500 group-hover:scale-110 motion-reduce:transition-none" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold text-ocean-950 group-hover:text-ocean-700">{service.title}</span>
                  <span className="mt-0.5 block text-[13px] leading-5 text-ink-muted">{service.description}</span>
                </span>
                <ArrowUpRight className="h-4 w-4 shrink-0 text-ocean-600 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>

        <ul className="mt-5 flex flex-wrap gap-x-7 gap-y-2 text-sm">
          {otherRoutes.map((route) => (
            <li key={route.href} className="text-ink-muted">
              {route.label}{" "}
              <Link href={route.href} className="group inline-flex items-center gap-1 font-semibold text-ocean-800 hover:text-ocean-950">
                {route.action}
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      </div>

      <div className="lg:col-span-5">
        <h2 className="text-2xl font-semibold tracking-tight text-ocean-950 sm:text-3xl">
          What happens <span className="font-display font-normal italic text-ocean-700">next</span>
        </h2>
        <ol className="mt-6 space-y-5">
          {referralNextSteps.map((step, index) => (
            <li key={step.title} className="relative flex gap-4">
              {index < referralNextSteps.length - 1 ? <span className="absolute left-[17px] top-10 h-[calc(100%-22px)] w-px bg-[#dbe4ee]" aria-hidden="true" /> : null}
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-ocean-200 bg-ocean-50 font-display text-lg italic text-ocean-700" aria-hidden="true">
                {index + 1}
              </span>
              <div className="pt-1">
                <h3 className="text-sm font-semibold text-ocean-950">{step.title}</h3>
                <p className="mt-1 text-sm leading-6 text-ink-muted">{step.text}</p>
              </div>
            </li>
          ))}
        </ol>

        <p className="mt-7 flex items-start gap-3 rounded-2xl bg-red-50 px-4 py-3 text-sm leading-6 text-red-900">
          <Siren className="mt-0.5 h-4 w-4 shrink-0 text-red-600" aria-hidden="true" />
          <span>
            <span className="font-semibold">Medical emergency?</span> Don&apos;t use this form. Call 999 or 112, or go to the nearest emergency
            department.
          </span>
        </p>
      </div>
    </section>
  );
}
