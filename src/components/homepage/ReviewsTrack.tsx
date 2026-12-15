"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { ShowcaseControls } from "@/components/homepage/showcase/ShowcaseControls";
import { useCarousel } from "@/components/homepage/showcase/useCarousel";

/** One review card (300px, the width of RepU's cards) plus the 14px gap between cards. */
const CARD_STEP = 314;

/**
 * All reviews in one row: Google reviews (RepU) and website reviews side by side. The row moves along
 * one card at a time on its own; people can swipe or scroll it, use the buttons, or pause it, and it
 * pauses on hover and focus. The buttons only show when some reviews are out of view.
 */
export function ReviewsTrack({ children }: { children: ReactNode }) {
  const trackRef = useRef<HTMLUListElement>(null);
  const carousel = useCarousel(trackRef, { intervalMs: 4500, step: CARD_STEP });
  const [scrollable, setScrollable] = useState(true);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    // Re-check when the screen size changes or the Google reviews arrive.
    const observer = new ResizeObserver(() => setScrollable(track.scrollWidth > track.clientWidth + 4));
    observer.observe(track);
    for (const item of track.children) observer.observe(item);
    return () => observer.disconnect();
  }, []);

  return (
    <div aria-roledescription="carousel" aria-label="Reviews" className="mt-8" {...carousel.regionProps}>
      {/* RepU indents its cards by 4px, so the row's padding is 4px less than the page margin to line them up. */}
      <ul
        ref={trackRef}
        {...carousel.trackProps}
        className="-mx-6 flex items-stretch gap-2.5 overflow-x-auto overscroll-x-contain px-5 [scrollbar-width:none] sm:-mx-3 sm:px-2 [&::-webkit-scrollbar]:hidden"
      >
        {children}
      </ul>
      <div className={`mt-3 justify-end ${scrollable ? "flex" : "hidden"}`}>
        <ShowcaseControls label="reviews" stopped={carousel.stopped} onPrevious={carousel.previous} onNext={carousel.next} onTogglePlay={carousel.togglePlay} tone="light" />
      </div>
    </div>
  );
}
