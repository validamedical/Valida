"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, ChevronLeft, ChevronRight, X } from "lucide-react";
import { useId, useRef, useState, type KeyboardEvent } from "react";
import { contactAnchor, type TopicId } from "@/components/contact/contactData";
import type { Subservice } from "@/components/services/servicesData";

type SubserviceGalleryProps = {
  serviceTitle: string;
  subservices: Subservice[];
  topic: TopicId;
};

const pad = (value: number) => String(value).padStart(2, "0");

/**
 * Thumbnail cards for each subservice, sharing one native dialog so people can
 * step through every item in the service without closing and reopening.
 */
export function SubserviceGallery({ serviceTitle, subservices, topic }: SubserviceGalleryProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const titleId = useId();
  const summaryId = useId();

  const total = subservices.length;
  const active = subservices[activeIndex];
  const previous = subservices[(activeIndex - 1 + total) % total];
  const next = subservices[(activeIndex + 1) % total];

  // Page scrolling is locked by the `html:has(dialog[open])` rule in globals.css.
  const open = (index: number) => {
    setActiveIndex(index);
    dialogRef.current?.showModal();
    closeRef.current?.focus();
  };

  const close = () => dialogRef.current?.close();
  const step = (direction: 1 | -1) => setActiveIndex((index) => (index + direction + total) % total);

  const onDialogKeyDown = (event: KeyboardEvent<HTMLDialogElement>) => {
    if (event.key === "ArrowRight") step(1);
    if (event.key === "ArrowLeft") step(-1);
  };

  return (
    <>
      <ul className="mt-8 grid grid-cols-2 gap-2.5 sm:gap-3">
        {subservices.map((subservice, index) => {
          // With an odd count, the last card spans both columns and stays horizontal.
          const wide = total % 2 === 1 && index === total - 1;

          return (
            <li key={subservice.id} className={wide ? "col-span-2" : undefined}>
              <button
                type="button"
                onClick={() => open(index)}
                aria-haspopup="dialog"
                className={`group relative flex h-full w-full rounded-2xl border border-[#dbe4ee] bg-white text-left shadow-[0_6px_18px_rgba(15,47,74,0.05)] transition-[border-color,box-shadow,translate] duration-200 hover:-translate-y-0.5 hover:border-ocean-300 hover:shadow-[0_14px_30px_rgba(15,47,74,0.12)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ocean-600 focus-visible:ring-offset-2 motion-reduce:transition-none motion-reduce:hover:translate-y-0 ${
                  wide ? "items-center gap-3.5 p-2 pr-3.5" : "flex-col gap-2.5 p-1.5 pb-3 sm:flex-row sm:items-center sm:gap-3.5 sm:p-2 sm:pr-3.5"
                }`}
              >
                <span
                  className={`relative overflow-hidden rounded-xl bg-ocean-100 ${
                    wide ? "h-16 w-16 shrink-0" : "aspect-[3/2] w-full sm:aspect-auto sm:h-16 sm:w-16 sm:shrink-0"
                  }`}
                >
                  <Image
                    src={subservice.image}
                    alt=""
                    fill
                    sizes={wide ? "64px" : "(min-width: 640px) 64px, 45vw"}
                    className="object-cover transition-transform duration-500 group-hover:scale-110 motion-reduce:transition-none"
                  />
                </span>
                <span
                  className={`min-w-0 flex-1 font-semibold text-ocean-950 ${
                    wide ? "text-sm leading-5" : "px-1.5 text-[13px] leading-[18px] sm:px-0 sm:text-sm sm:leading-5"
                  }`}
                >
                  {subservice.title}
                  <span className="sr-only">, open details</span>
                </span>
                <span
                  className={`flex shrink-0 items-center justify-center rounded-full border border-ocean-200 bg-white text-ocean-700 transition-colors group-hover:border-ocean-700 group-hover:bg-ocean-700 group-hover:text-white ${
                    wide ? "h-8 w-8" : "absolute right-3 top-3 h-7 w-7 shadow-[0_4px_10px_rgba(15,47,74,0.18)] sm:static sm:h-8 sm:w-8 sm:shadow-none"
                  }`}
                  aria-hidden="true"
                >
                  <ArrowUpRight className="h-4 w-4" />
                </span>
              </button>
            </li>
          );
        })}
      </ul>

      <dialog
        ref={dialogRef}
        aria-labelledby={titleId}
        aria-describedby={summaryId}
        onKeyDown={onDialogKeyDown}
        onClick={(event) => {
          // A click on the dialog box itself (not its content) is a click on the backdrop.
          if (event.target === event.currentTarget) close();
        }}
        className="m-auto max-h-[calc(100dvh-24px)] w-[min(960px,calc(100%-24px))] overflow-hidden rounded-[28px] border border-[#c3d0dd] bg-white p-0 text-ocean-950 opacity-100 shadow-[0_40px_120px_rgba(15,47,74,0.35)] transition-[opacity,translate] duration-300 backdrop:bg-[#0b2236]/55 backdrop:backdrop-blur-sm starting:open:translate-y-4 starting:open:opacity-0 motion-reduce:transition-none"
      >
        <div className="relative grid max-h-[calc(100dvh-24px)] overflow-y-auto md:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
          <button
            ref={closeRef}
            type="button"
            onClick={close}
            aria-label="Close details"
            className="absolute right-4 top-4 z-10 inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#dbe4ee] bg-white/95 text-ocean-950 shadow-[0_6px_16px_rgba(15,47,74,0.15)] transition-colors hover:bg-ocean-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ocean-600"
          >
            <X className="h-[18px] w-[18px]" strokeWidth={1.8} aria-hidden="true" />
          </button>

          <div className="relative isolate flex flex-col justify-center overflow-hidden bg-[#0f2f4a] p-4 pt-16 text-white sm:p-6 sm:pt-16 md:p-7">
            <div className="absolute -left-20 -top-20 -z-10 h-64 w-64 rounded-full bg-[#2b7fd6]/30 blur-3xl" aria-hidden="true" />
            <div className="absolute -bottom-24 -right-16 -z-10 h-64 w-64 rounded-full bg-[#b6d9ff]/15 blur-3xl" aria-hidden="true" />

            {/* The whole photo is shown at its own proportions, never cropped. */}
            <figure>
              <div className="overflow-hidden rounded-2xl bg-[#143b5b] shadow-[0_20px_50px_rgba(0,0,0,0.35)] ring-1 ring-white/15">
                <Image
                  key={active.image}
                  src={active.image}
                  alt={active.imageAlt}
                  width={1672}
                  height={941}
                  sizes="(min-width: 960px) 400px, (min-width: 768px) 45vw, 100vw"
                  className="block h-auto w-full opacity-100 transition-opacity duration-500 starting:opacity-0 motion-reduce:transition-none"
                />
              </div>
              <figcaption className="mt-4 flex items-end justify-between gap-4">
                <span className="text-sm leading-5 text-white/80">{serviceTitle}</span>
                <span className="shrink-0 font-display text-3xl italic leading-none text-[#b6d9ff]" aria-label={`Item ${activeIndex + 1} of ${total}`}>
                  {pad(activeIndex + 1)}
                  <span className="text-lg text-white/55"> / {pad(total)}</span>
                </span>
              </figcaption>
            </figure>

            {total > 1 ? (
              <div className="mt-5 hidden gap-2 md:flex">
                {subservices.map((subservice, index) => (
                  <button
                    key={subservice.id}
                    type="button"
                    onClick={() => setActiveIndex(index)}
                    aria-label={`Show ${subservice.title}`}
                    aria-current={index === activeIndex ? "true" : undefined}
                    className={`relative aspect-[3/2] min-w-0 flex-1 overflow-hidden rounded-lg ring-offset-2 ring-offset-[#0f2f4a] transition-[opacity,box-shadow] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${
                      index === activeIndex ? "opacity-100 ring-2 ring-[#b6d9ff]" : "opacity-55 hover:opacity-90"
                    }`}
                  >
                    <Image src={subservice.image} alt="" fill sizes="80px" className="object-cover" />
                  </button>
                ))}
              </div>
            ) : null}
          </div>

          <div key={active.id} className="flex flex-col p-6 opacity-100 transition-opacity duration-300 starting:opacity-0 sm:p-8 md:pt-16 motion-reduce:transition-none">
            <h3 id={titleId} className="pr-12 text-2xl font-semibold leading-tight tracking-tight text-ocean-950 sm:text-3xl md:pr-0">
              {active.title}
            </h3>
            <p id={summaryId} className="mt-4 text-[15px] leading-7 text-ink-muted">
              {active.summary}
            </p>

            <h4 className="mt-7 text-sm font-semibold text-ocean-950">
              What to <span className="font-display text-base font-normal italic text-ocean-700">expect</span>
            </h4>
            <ol className="mt-4 space-y-4">
              {active.details.map((detail, index) => (
                <li key={detail} className="relative flex gap-4">
                  {index < active.details.length - 1 ? (
                    <span className="absolute left-[15px] top-9 h-[calc(100%-20px)] w-px bg-[#dbe4ee]" aria-hidden="true" />
                  ) : null}
                  <span className="relative flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-ocean-200 bg-ocean-50 font-display text-[15px] italic text-ocean-700" aria-hidden="true">
                    {index + 1}
                  </span>
                  <span className="pt-1 text-sm leading-6 text-ink-muted">{detail}</span>
                </li>
              ))}
            </ol>

            <p className="mt-7 rounded-2xl bg-ocean-50 px-4 py-3 text-xs leading-5 text-ink-muted">
              Availability, referral requirements and the final plan are confirmed with the Valida Medical team before booking.
            </p>

            <div className="flex-1" aria-hidden="true" />
            <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-[#dbe4ee] pt-5">
              <Link
                href={{ pathname: "/contact", query: { topic }, hash: contactAnchor }}
                onClick={close}
                className="glass-blue-button group inline-flex items-center gap-2 rounded-full px-5 py-3 text-sm font-semibold"
              >
                Ask about this
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none" aria-hidden="true" />
              </Link>

              {total > 1 ? (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => step(-1)}
                    aria-label={`Previous: ${previous.title}`}
                    className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#c3d0dd] bg-white text-ocean-800 transition-colors hover:border-ocean-700 hover:bg-ocean-700 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ocean-600"
                  >
                    <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => step(1)}
                    aria-label={`Next: ${next.title}`}
                    className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#c3d0dd] bg-white text-ocean-800 transition-colors hover:border-ocean-700 hover:bg-ocean-700 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ocean-600"
                  >
                    <ChevronRight className="h-5 w-5" aria-hidden="true" />
                  </button>
                </div>
              ) : null}
            </div>
          </div>
        </div>
      </dialog>
    </>
  );
}
