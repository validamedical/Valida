"use client";

import { useRef, type ReactNode } from "react";
import { ShowcaseControls } from "@/components/homepage/showcase/ShowcaseControls";
import { useCarousel } from "@/components/homepage/showcase/useCarousel";

/**
 * Reviews sit in one row on every screen size and move along on their own, so new reviews
 * lengthen the row instead of making the section taller. People can swipe or scroll it,
 * use the buttons, or pause it; it also pauses on hover and focus.
 * Visible cards: about one on phones, two on tablets, three from laptops up (so even four reviews move).
 */
export function ReviewsTrack({ children }: { children: ReactNode }) {
  const trackRef = useRef<HTMLUListElement>(null);
  const carousel = useCarousel(trackRef, { intervalMs: 4500 });

  return (
    <div aria-roledescription="carousel" aria-label="Reviews" {...carousel.regionProps}>
      <ul
        ref={trackRef}
        {...carousel.trackProps}
        className="-mx-6 mt-8 grid snap-x snap-mandatory scroll-px-6 auto-cols-[82%] grid-flow-col gap-4 overflow-x-auto overscroll-x-contain px-6 pb-6 pt-1 [scrollbar-width:none] sm:-mx-3 sm:scroll-px-3 sm:auto-cols-[calc((100%-16px)/2)] sm:px-3 lg:auto-cols-[calc((100%-40px)/3)] lg:gap-5 [&::-webkit-scrollbar]:hidden"
      >
        {children}
      </ul>
      <div className="mt-1 flex justify-end">
        <ShowcaseControls label="reviews" stopped={carousel.stopped} onPrevious={carousel.previous} onNext={carousel.next} onTogglePlay={carousel.togglePlay} tone="light" />
      </div>
    </div>
  );
}
