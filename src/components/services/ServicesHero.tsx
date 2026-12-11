import Image from "next/image";
import Link from "next/link";
import { ArrowDownRight, ArrowRight } from "lucide-react";
import { serviceGroups } from "@/components/services/servicesData";

export function ServicesHero() {
  return (
    <section aria-labelledby="services-heading" className="relative isolate overflow-hidden bg-[#0f2f4a] text-white">
      <div className="absolute inset-0 -z-10" aria-hidden="true">
        <div className="absolute -left-40 -top-40 h-[560px] w-[560px] rounded-full bg-[#2d7fd8]/35 blur-3xl" />
        <div className="absolute -bottom-40 right-0 h-[460px] w-[460px] rounded-full bg-[#4d9be8]/20 blur-3xl" />
      </div>

      <div className="mx-auto grid max-w-7xl items-center gap-12 px-6 py-16 sm:px-10 sm:py-20 lg:grid-cols-12 lg:gap-12 lg:px-12 lg:py-24">
        <div className="lg:col-span-5">
          <h1 id="services-heading" className="text-4xl font-semibold leading-[1.08] tracking-tight sm:text-5xl lg:text-[3.4rem]">
            Clear support from assessment to <span className="font-display font-normal italic text-[#b6d9ff]">follow-up.</span>
          </h1>
          <p className="mt-6 max-w-md text-[15px] leading-7 text-white/75">
            Valida Medical brings cardiopulmonary physiotherapy, clinical assessment, equipment support and practical training together for patients, caregivers and healthcare teams.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="#cardiopulmonary-physiotherapy" className="glass-blue-button inline-flex items-center justify-center gap-2 rounded-full px-6 py-3.5 text-sm font-semibold">
              Explore services
              <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link href="/contact" className="inline-flex items-center justify-center rounded-full border border-white/20 bg-white/10 px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-white/20">
              Make an enquiry
            </Link>
          </div>
        </div>

        {/* A mosaic of the four services; each tile jumps to its section below. */}
        <ul className="grid grid-cols-2 gap-3 sm:gap-4 lg:col-span-7">
          {serviceGroups.map((service, index) => (
            <li key={service.id} className={index % 2 === 1 ? "sm:translate-y-8" : undefined}>
              <Link
                href={`#${service.id}`}
                className="group relative block aspect-[4/5] overflow-hidden rounded-[22px] border border-white/15 shadow-[0_24px_60px_rgba(0,0,0,0.3)] sm:aspect-[5/4]"
              >
                <Image
                  src={service.image}
                  alt=""
                  fill
                  sizes="(min-width: 1024px) 340px, 50vw"
                  preload={index < 2}
                  className="object-cover transition-transform duration-700 ease-out group-hover:scale-105 motion-reduce:transition-none"
                />
                <span className="absolute inset-0 bg-gradient-to-t from-[#0b2236]/90 via-[#0b2236]/20 to-transparent" aria-hidden="true" />
                <span className="absolute left-4 top-3 font-display text-2xl italic text-white [text-shadow:0_2px_14px_rgba(0,0,0,0.55)] sm:left-5 sm:top-4 sm:text-3xl" aria-hidden="true">
                  {service.number}
                </span>
                <span className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-4 sm:p-5">
                  <span className="text-sm font-semibold leading-snug sm:text-base">{service.title}</span>
                  <span className="hidden h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white text-ocean-800 transition-transform group-hover:-rotate-45 motion-reduce:transition-none sm:flex" aria-hidden="true">
                    <ArrowRight className="h-4 w-4" />
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
