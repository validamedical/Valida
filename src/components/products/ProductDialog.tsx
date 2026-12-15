"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, BookOpenText, ChevronLeft, ChevronRight, X } from "lucide-react";
import { AddToOrder } from "@/components/order/AddToOrder";
import { useOrderLines } from "@/components/order/orderStore";
import { Suspense, use, useId, type KeyboardEvent, type RefObject } from "react";
import { contactAnchor } from "@/components/contact/contactData";
import { isSaleOnly, type Product } from "@/components/products/productsData";
import type { ProductGuide } from "@/lib/publications/publicationData";

type ProductDialogProps = {
  dialogRef: RefObject<HTMLDialogElement | null>;
  closeRef: RefObject<HTMLButtonElement | null>;
  products: Product[];
  activeIndex: number;
  onStep: (direction: 1 | -1) => void;
  /** Changes each time the dialog opens, so the order picker starts from the current basket. */
  session: number;
  /** Published guides by product id, streamed from the server after the page has rendered. */
  guides: Promise<Record<string, ProductGuide>>;
};

/** A link to the product's guide in Publications, shown only once that article is live. */
function GuideLink({ guides, productId, onOpen }: { guides: Promise<Record<string, ProductGuide>>; productId: string; onOpen: () => void }) {
  const guide = use(guides)[productId];
  if (!guide) return null;
  return (
    <Link
      href={`/publications/${guide.slug}`}
      onClick={onOpen}
      className="group mt-5 flex items-center gap-3 rounded-2xl border border-[#dbe4ee] bg-[#f7fbff] p-3 pr-4 transition-colors hover:border-ocean-300 hover:bg-ocean-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ocean-600"
      data-product-guide
    >
      <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-ocean-700 ring-1 ring-[#dbe4ee]" aria-hidden="true">
        <BookOpenText className="h-[18px] w-[18px]" strokeWidth={1.8} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-semibold text-ocean-950">
          Read our guide <span className="font-normal text-ink-muted">· {guide.readMinutes} min read</span>
        </span>
        <span className="mt-0.5 line-clamp-2 text-xs leading-5 text-ink-muted">{guide.title}</span>
      </span>
      <ArrowRight className="h-4 w-4 shrink-0 text-ocean-700 transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none" aria-hidden="true" />
    </Link>
  );
}

const pad = (value: number) => String(value).padStart(2, "0");

const roundButton =
  "inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#c3d0dd] bg-white text-ocean-800 transition-colors hover:border-ocean-700 hover:bg-ocean-700 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ocean-600";

/** One shared native dialog for the catalogue; previous/next steps through the products currently shown. */
export function ProductDialog({ dialogRef, closeRef, products, activeIndex, onStep, session, guides }: ProductDialogProps) {
  const lines = useOrderLines();
  const titleId = useId();
  const summaryId = useId();

  const total = products.length;
  const active = products[activeIndex];
  const close = () => dialogRef.current?.close();

  const onKeyDown = (event: KeyboardEvent<HTMLDialogElement>) => {
    if (event.key === "ArrowRight") onStep(1);
    if (event.key === "ArrowLeft") onStep(-1);
  };

  const prices = active
    ? [
        { label: "Buy", value: active.retail },
        { label: "Bulk, 5 or more", value: active.bulk },
        { label: "Hire or lease", value: isSaleOnly(active) ? "Purchase only" : active.lease },
      ]
    : [];

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      aria-describedby={summaryId}
      onKeyDown={onKeyDown}
      onClick={(event) => {
        // A click on the dialog box itself (not its content) is a click on the backdrop.
        if (event.target === event.currentTarget) close();
      }}
      className="m-auto max-h-[calc(100dvh-24px)] w-[min(960px,calc(100%-24px))] overflow-hidden rounded-[28px] border border-[#c3d0dd] bg-white p-0 text-ocean-950 opacity-100 shadow-[0_40px_120px_rgba(15,47,74,0.35)] transition-[opacity,translate] duration-300 backdrop:bg-[#0b2236]/55 backdrop:backdrop-blur-sm starting:open:translate-y-4 starting:open:opacity-0 motion-reduce:transition-none"
    >
      <div className="relative grid max-h-[calc(100dvh-24px)] overflow-y-auto md:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
        <button
          ref={closeRef}
          type="button"
          onClick={close}
          aria-label="Close details"
          className="absolute right-4 top-4 z-20 inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#dbe4ee] bg-white/95 text-ocean-950 shadow-[0_6px_16px_rgba(15,47,74,0.15)] transition-colors hover:bg-ocean-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ocean-600"
        >
          <X className="h-[18px] w-[18px]" strokeWidth={1.8} aria-hidden="true" />
        </button>

        {active ? (
          <>
            <div className="relative isolate flex flex-col justify-center overflow-hidden bg-[#0f2f4a] p-4 pt-16 text-white sm:p-6 sm:pt-16 md:p-7">
              <div className="absolute -left-20 -top-20 -z-10 h-64 w-64 rounded-full bg-[#2b7fd6]/30 blur-3xl" aria-hidden="true" />
              <div className="absolute -bottom-24 -right-16 -z-10 h-64 w-64 rounded-full bg-[#b6d9ff]/15 blur-3xl" aria-hidden="true" />

              {/* The whole photo is shown at its own proportions, never cropped. */}
              <figure>
                <div className="overflow-hidden rounded-2xl bg-ocean-50 shadow-[0_20px_50px_rgba(0,0,0,0.35)] ring-1 ring-white/15">
                  <Image
                    key={active.image}
                    src={active.image}
                    alt={active.imageAlt}
                    width={1536}
                    height={1024}
                    sizes="(min-width: 960px) 420px, (min-width: 768px) 45vw, 100vw"
                    className="block h-auto w-full opacity-100 transition-opacity duration-500 starting:opacity-0 motion-reduce:transition-none"
                  />
                </div>
                <figcaption className="mt-4 flex items-end justify-between gap-4">
                  <span className="text-sm leading-5 text-white/80">{active.categoryLabel}</span>
                  <span className="shrink-0 font-display text-3xl italic leading-none text-[#b6d9ff]" aria-label={`Product ${activeIndex + 1} of ${total}`}>
                    {pad(activeIndex + 1)}
                    <span className="text-lg text-white/55"> / {pad(total)}</span>
                  </span>
                </figcaption>
              </figure>
            </div>

            <div key={active.id} className="flex flex-col p-6 pb-0 opacity-100 transition-opacity duration-300 starting:opacity-0 sm:p-8 sm:pb-0 md:pt-16 motion-reduce:transition-none">
              <h3 id={titleId} className="pr-12 text-2xl font-semibold leading-tight tracking-tight text-ocean-950 sm:text-3xl md:pr-0">
                {active.title}
              </h3>
              <p id={summaryId} className="mt-3 text-[15px] leading-7 text-ink-muted">
                {active.description}
              </p>

              <Suspense fallback={null}>
                <GuideLink guides={guides} productId={active.id} onOpen={close} />
              </Suspense>

              <dl className="mt-6 divide-y divide-[#dbe4ee] rounded-2xl border border-[#dbe4ee]">
                {prices.map((price, index) => (
                  <div key={price.label} className={`flex items-baseline justify-between gap-4 px-4 py-2.5 ${index === 0 ? "bg-ocean-50/70" : ""}`}>
                    <dt className="shrink-0 text-sm text-ink-muted">{price.label}</dt>
                    <dd className={`text-right font-semibold text-ocean-950 ${index === 0 ? "text-lg" : "text-sm"}`}>{price.value}</dd>
                  </div>
                ))}
              </dl>

              <section aria-label="Add to your order" className="mt-5 rounded-2xl border border-ocean-200 bg-ocean-50/60 p-4">
                {lines ? <AddToOrder key={`${active.id}-${session}`} product={active} onViewOrder={close} /> : null}
              </section>

              {active.note ? (
                <p className="mt-5 text-sm leading-6 text-ink-muted">
                  <span className="font-semibold text-ocean-950">Good to know: </span>
                  {active.note}
                </p>
              ) : null}

              {active.sources.length > 0 ? (
                <details className="mt-3 text-xs text-ink-muted">
                  <summary className="cursor-pointer list-none font-medium text-ocean-800 underline decoration-ocean-300 underline-offset-4 hover:text-ocean-950 [&::-webkit-details-marker]:hidden">
                    Price references ({active.sources.length})
                  </summary>
                  <ul className="mt-2 space-y-1">
                    {active.sources.map((source, index) => (
                      <li key={`${index}-${source.url}`}>
                        <a href={source.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 hover:text-ocean-800">
                          {source.label}
                          <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                          <span className="sr-only">(opens in a new tab)</span>
                        </a>
                      </li>
                    ))}
                  </ul>
                </details>
              ) : null}

              <div className="flex-1" aria-hidden="true" />

              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#dbe4ee] py-5 sm:py-6">
                <Link
                  href={{ pathname: "/contact", query: { topic: "order", product: active.title }, hash: contactAnchor }}
                  onClick={close}
                  className="text-sm font-semibold text-ocean-800 underline decoration-ocean-300 underline-offset-4 hover:text-ocean-950"
                >
                  Ask a question about this
                </Link>

                {total > 1 ? (
                  <div className="flex items-center gap-2">
                    <button type="button" onClick={() => onStep(-1)} aria-label={`Previous: ${products[(activeIndex - 1 + total) % total].title}`} className={roundButton}>
                      <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                    </button>
                    <button type="button" onClick={() => onStep(1)} aria-label={`Next: ${products[(activeIndex + 1) % total].title}`} className={roundButton}>
                      <ChevronRight className="h-5 w-5" aria-hidden="true" />
                    </button>
                  </div>
                ) : null}
              </div>
            </div>
          </>
        ) : null}
      </div>
    </dialog>
  );
}
