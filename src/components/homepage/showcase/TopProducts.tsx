"use client";

import Link from "next/link";
import { useRef } from "react";
import { ArrowRight } from "lucide-react";
import { ShowcaseControls } from "@/components/homepage/showcase/ShowcaseControls";
import { useCarousel, useShuffled } from "@/components/homepage/showcase/useCarousel";
import { ProductCard } from "@/components/products/ProductCard";
import { products } from "@/components/products/productsData";

export const carouselTrack =
  // The padding plus matching negative margin leaves room for card shadows, which the scroll area would otherwise clip.
  "-mx-3 -mb-6 grid snap-x snap-mandatory scroll-px-3 auto-cols-[calc((100%-12px)/2)] grid-flow-col gap-3 overflow-x-auto overscroll-x-contain px-3 pb-8 pt-2 [scrollbar-width:none] sm:auto-cols-[calc((100%-32px)/3)] sm:gap-4 lg:auto-cols-[calc((100%-60px)/4)] lg:gap-5 [&::-webkit-scrollbar]:hidden";

/** Individual product cards in a self-scrolling row, in a random order each visit. */
export function TopProducts() {
  const { items, ready } = useShuffled("products", products);
  const trackRef = useRef<HTMLUListElement>(null);
  const carousel = useCarousel(trackRef, { ready });

  return (
    <section id="top-products" aria-labelledby="top-products-heading" aria-roledescription="carousel" {...carousel.regionProps} className="border-y border-ocean-100 bg-ocean-50/60">
      <div className="mx-auto max-w-7xl px-6 py-16 sm:px-10 lg:px-12 lg:py-20">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 id="top-products-heading" className="text-3xl font-semibold tracking-tight text-ocean-950 sm:text-4xl">
              Our top <span className="font-display font-normal italic text-ocean-700">products</span>
            </h2>
            <p className="mt-2 max-w-xl text-sm leading-6 text-ink-muted">Respiratory, oxygen and home-care equipment to buy or hire. Add to your order in one tap.</p>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/products" className="group hidden items-center gap-1.5 text-sm font-semibold text-ocean-800 hover:text-ocean-950 sm:inline-flex">
              All products
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none" aria-hidden="true" />
            </Link>
            <ShowcaseControls label="products" stopped={carousel.stopped} onPrevious={carousel.previous} onNext={carousel.next} onTogglePlay={carousel.togglePlay} tone="light" />
          </div>
        </div>

        <ul
          ref={trackRef}
          {...carousel.trackProps}
          aria-label="Featured products"
          className={`${carouselTrack} mt-8 transition-opacity duration-500 ${ready ? "opacity-100" : "opacity-0"}`}
        >
          {items.map((product) => (
            <li key={product.id} className="snap-start">
              <ProductCard product={product} href={`/products?product=${product.id}`} />
            </li>
          ))}
        </ul>

        <Link href="/products" className="group mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-ocean-800 hover:text-ocean-950 sm:hidden">
          All products
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}
