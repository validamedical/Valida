import { Clock, MapPin, Navigation } from "lucide-react";
import { LocationMap, directionsUrl, mapsUrl } from "@/components/location/LocationMap";
import { siteConfig } from "@/config/site";

const { location, contact } = siteConfig;

export function ContactVisit() {
  return (
    <section id="visit" aria-labelledby="visit-heading" className="bg-ocean-50 py-20 lg:py-24">
      <div className="mx-auto max-w-7xl px-6 sm:px-10 lg:px-12">
        <div className="relative">
          <LocationMap className="h-[360px] rounded-[28px] sm:h-[440px] lg:h-[520px]" />

          {/* Floats over the map on large screens, sits below it on small ones. */}
          <div className="relative z-10 -mt-16 mx-3 rounded-[24px] border border-ocean-100 bg-white p-6 shadow-[0_30px_70px_rgba(15,47,74,0.18)] sm:mx-8 sm:p-8 lg:absolute lg:left-8 lg:top-8 lg:m-0 lg:w-[380px]">
            <h2 id="visit-heading" className="text-2xl font-semibold tracking-tight text-ocean-950">
              Parklands, <span className="font-display font-normal italic text-ocean-700">Nairobi</span>
            </h2>

            <address className="mt-6 flex gap-3 not-italic">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-ocean-700 text-white" aria-hidden="true">
                <MapPin className="h-5 w-5" />
              </span>
              <span className="text-sm leading-6">
                <span className="block font-semibold text-ocean-950">
                  {location.building}, {location.suite}
                </span>
                <span className="block text-ink-muted">{location.street}</span>
                <span className="block text-ink-muted">{location.area}</span>
              </span>
            </address>

            <p className="mt-4 flex items-center gap-3 text-sm text-ink-muted">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-ocean-100 text-ocean-700" aria-hidden="true">
                <Clock className="h-5 w-5" />
              </span>
              {contact.hours}
            </p>

            <div className="mt-7 grid gap-3 sm:grid-cols-2">
              <a href={directionsUrl} target="_blank" rel="noreferrer" className="glass-blue-button inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full px-5 py-3 text-sm font-semibold">
                <Navigation className="h-4 w-4" aria-hidden="true" />
                Directions
                <span className="sr-only">(opens Google Maps in a new tab)</span>
              </a>
              <a href={mapsUrl} target="_blank" rel="noreferrer" className="glass-white-button inline-flex items-center justify-center whitespace-nowrap rounded-full px-5 py-3 text-sm font-semibold">
                Open map
                <span className="sr-only">(opens Google Maps in a new tab)</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
