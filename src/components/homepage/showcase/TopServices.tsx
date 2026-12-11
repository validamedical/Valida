"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { ShowcaseControls } from "@/components/homepage/showcase/ShowcaseControls";
import { carouselTrack } from "@/components/homepage/showcase/TopProducts";
import { useCarousel, useShuffled } from "@/components/homepage/showcase/useCarousel";
import { serviceGroups, serviceShortTitle } from "@/components/services/servicesData";

/** Every individual service, with the service group it belongs to. */
const services = serviceGroups.flatMap((group) => group.subservices.map((subservice) => ({ group, subservice })));

/** Individual service cards in a self-scrolling row, in a random order each visit. */
export function TopServices() {
  const { items, ready } = useShuffled("services", services);
  const trackRef = useRef<HTMLUListElement>(null);
  const carousel = useCarousel(trackRef, { intervalMs: 5000, ready });

  return (
    <section id="services" aria-labelledby="top-services-heading" aria-roledescription="carousel" {...carousel.regionProps} className="relative isolate overflow-hidden bg-[#0f2f4a] text-white">
      <div className="absolute -left-32 -top-32 -z-10 h-96 w-96 rounded-full bg-[#2b7fd6]/25 blur-3xl" aria-hidden="true" />
      <div className="absolute -bottom-32 -right-24 -z-10 h-96 w-96 rounded-full bg-[#b6d9ff]/10 blur-3xl" aria-hidden="true" />

      <div className="mx-auto max-w-7xl px-6 py-16 sm:px-10 lg:px-12 lg:py-20">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 id="top-services-heading" className="text-3xl font-semibold tracking-tight sm:text-4xl">
              Top <span className="font-display font-normal italic text-[#b6d9ff]">services</span>
            </h2>
            <p className="mt-2 max-w-xl text-sm leading-6 text-white/70">Physiotherapy, assessments, equipment support and training, delivered by one team.</p>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/services" className="group hidden items-center gap-1.5 text-sm font-semibold text-white/85 hover:text-white sm:inline-flex">
              All services
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none" aria-hidden="true" />
            </Link>
            <ShowcaseControls label="services" stopped={carousel.stopped} onPrevious={carousel.previous} onNext={carousel.next} onTogglePlay={carousel.togglePlay} />
          </div>
        </div>

        <ul
          ref={trackRef}
          {...carousel.trackProps}
          aria-label="Featured services"
          className={`${carouselTrack} mt-8 transition-opacity duration-500 ${ready ? "opacity-100" : "opacity-0"}`}
        >
          {items.map(({ group, subservice }) => (
            <li key={subservice.id} className="snap-start">
              <Link
                href={`/services#${group.id}`}
                className="group flex h-full flex-col overflow-hidden rounded-[20px] bg-white text-ocean-950 shadow-[0_12px_28px_rgba(0,0,0,0.18)] transition-[translate,box-shadow] duration-200 hover:-translate-y-0.5 hover:shadow-[0_18px_36px_rgba(0,0,0,0.26)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#0f2f4a] motion-reduce:transition-none motion-reduce:hover:translate-y-0 sm:rounded-[24px]"
              >
                <span className="relative block aspect-[4/3] overflow-hidden bg-ocean-100">
                  <Image src={subservice.image} alt="" fill sizes="(min-width: 1024px) 290px, (min-width: 640px) 31vw, 48vw" className="object-cover transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none" />
                  <span className="absolute left-2 top-2 max-w-[calc(100%-16px)] truncate rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-semibold text-ocean-800 shadow-sm sm:left-3 sm:top-3 sm:text-xs">
                    {serviceShortTitle[group.id] ?? group.title}
                  </span>
                </span>
                <span className="flex flex-1 flex-col p-3 sm:p-5">
                  <span className="line-clamp-3 text-[13px] font-semibold leading-[18px] sm:line-clamp-2 sm:text-base sm:leading-6">{subservice.title}</span>
                  <span className="mt-2 hidden text-sm leading-6 text-ink-muted sm:line-clamp-2">{subservice.summary}</span>
                  <span className="mt-auto inline-flex items-center gap-1 pt-3 text-xs font-semibold text-ocean-700 sm:pt-4 sm:text-sm">
                    Learn more
                    <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 motion-reduce:transition-none" aria-hidden="true" />
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>

        <Link href="/services" className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-white/85 hover:text-white sm:hidden">
          All services
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}
