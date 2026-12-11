"use client";

import { useEffect, useState } from "react";
import { serviceGroups, serviceShortTitle } from "@/components/services/servicesData";

/** Sticky jump links that highlight the service currently in view. */
export function ServicesNav() {
  const [active, setActive] = useState<string>(serviceGroups[0].id);

  useEffect(() => {
    let frame = 0;
    // The current section is the last one whose top has passed 40% of the viewport; above them all, the first.
    const update = () => {
      frame = 0;
      const line = window.innerHeight * 0.4;
      let current = serviceGroups[0].id;
      for (const service of serviceGroups) {
        const el = document.getElementById(service.id);
        if (el && el.getBoundingClientRect().top <= line) current = service.id;
      }
      setActive(current);
    };
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <nav aria-label="Services" className="sticky top-0 z-30 border-b border-ocean-100 bg-white/85 backdrop-blur-md">
      <ul className="mx-auto flex max-w-7xl gap-2 overflow-x-auto px-6 py-3 [scrollbar-width:none] sm:px-10 lg:px-12 [&::-webkit-scrollbar]:hidden">
        {serviceGroups.map((service) => {
          const current = service.id === active;
          return (
            <li key={service.id} className="shrink-0">
              <a
                href={`#${service.id}`}
                aria-current={current ? "location" : undefined}
                className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition ${
                  current ? "bg-ocean-700 text-white shadow-[0_8px_20px_rgba(45,127,216,0.25)]" : "text-ocean-950 hover:bg-ocean-50"
                }`}
              >
                <span className={`font-display italic ${current ? "text-white/80" : "text-ocean-700"}`}>{service.number}</span>
                {serviceShortTitle[service.id] ?? service.title}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
