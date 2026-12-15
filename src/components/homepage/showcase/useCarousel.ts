"use client";

import { useEffect, useEffectEvent, useRef, useState, useSyncExternalStore, type FocusEvent, type RefObject } from "react";

const noopSubscribe = () => () => {};
const orders = new Map<string, number[]>();

function shuffledOrder(key: string, count: number) {
  const cached = orders.get(key);
  if (cached && cached.length === count) return cached;
  const order = Array.from({ length: count }, (_, index) => index);
  for (let index = order.length - 1; index > 0; index -= 1) {
    const swap = Math.floor(Math.random() * (index + 1));
    [order[index], order[swap]] = [order[swap], order[index]];
  }
  orders.set(key, order);
  return order;
}

/**
 * The items in a random order, picked once per page load in the browser.
 * `ready` is false while server rendering and hydrating (items are then in their
 * original order), so callers can keep the row hidden until the shuffle lands.
 */
export function useShuffled<T>(key: string, items: T[]) {
  const order = useSyncExternalStore(noopSubscribe, () => shuffledOrder(key, items.length), () => null);
  return { items: order ? order.map((index) => items[index]) : items, ready: order !== null };
}

const reducedMotionQuery = "(prefers-reduced-motion: reduce)";
const subscribeReducedMotion = (callback: () => void) => {
  const media = window.matchMedia(reducedMotionQuery);
  media.addEventListener("change", callback);
  return () => media.removeEventListener("change", callback);
};

/** How long auto-scrolling waits after someone swipes, scrolls or uses the arrows. */
const QUIET_AFTER_INTERACTION = 8000;

/**
 * A horizontally scrolling row that advances one card at a time on its own.
 * It pauses on hover, keyboard focus, the pause button, after manual
 * scrolling, and in background tabs. Reduced-motion users start paused.
 * `step` sets a fixed scroll distance for rows whose first item isn't one card wide.
 */
export function useCarousel(trackRef: RefObject<HTMLUListElement | null>, { intervalMs = 4500, ready = true, step }: { intervalMs?: number; ready?: boolean; step?: number } = {}) {
  const lastInteraction = useRef(0);
  const reducedMotion = useSyncExternalStore(subscribeReducedMotion, () => window.matchMedia(reducedMotionQuery).matches, () => false);

  const [userStopped, setUserStopped] = useState<boolean | null>(null);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const stopped = userStopped ?? reducedMotion;
  const paused = stopped || hovered || focused;

  /** Scroll by one card; wraps to the other end at either edge. */
  const scrollByCard = (direction: 1 | -1) => {
    const track = trackRef.current;
    const card = track?.firstElementChild as HTMLElement | null | undefined;
    if (!track || !card) return;
    const gap = Number.parseFloat(getComputedStyle(track).columnGap) || 0;
    const max = track.scrollWidth - track.clientWidth;
    let left = track.scrollLeft + direction * (step ?? card.getBoundingClientRect().width + gap);
    if (direction === 1 && track.scrollLeft >= max - 4) left = 0;
    if (direction === -1 && track.scrollLeft <= 4) left = max;
    track.scrollTo({ left, behavior: reducedMotion ? "auto" : "smooth" });
  };

  const tick = useEffectEvent(() => {
    if (document.hidden || Date.now() - lastInteraction.current < QUIET_AFTER_INTERACTION) return;
    scrollByCard(1);
  });

  // When the shuffled order lands, browsers keep the previously snapped card in view,
  // which would start the row part-way along. Start it from the first card instead.
  useEffect(() => {
    if (ready) trackRef.current?.scrollTo({ left: 0, behavior: "auto" });
  }, [ready, trackRef]);

  useEffect(() => {
    if (paused) return;
    const id = window.setInterval(tick, intervalMs);
    return () => window.clearInterval(id);
  }, [paused, intervalMs]);

  const noteInteraction = () => {
    lastInteraction.current = Date.now();
  };

  return {
    stopped,
    next: () => {
      noteInteraction();
      scrollByCard(1);
    },
    previous: () => {
      noteInteraction();
      scrollByCard(-1);
    },
    togglePlay: () => setUserStopped(!stopped),
    regionProps: {
      onMouseEnter: () => setHovered(true),
      onMouseLeave: () => setHovered(false),
      onFocus: () => setFocused(true),
      onBlur: (event: FocusEvent<HTMLElement>) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setFocused(false);
      },
    },
    trackProps: {
      onPointerDown: noteInteraction,
      onWheel: noteInteraction,
      onTouchStart: noteInteraction,
    },
  };
}
