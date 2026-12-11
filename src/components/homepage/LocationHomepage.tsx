import { Clock, Mail, MapPin, Navigation, Phone } from "lucide-react";
import { directionsUrl, mapsUrl } from "@/components/location/LocationMap";
import { LocationMapPreview } from "@/components/location/LocationMapPreview";
import { siteConfig } from "@/config/site";

const { location, contact } = siteConfig;

const rows = [
  { icon: MapPin, label: "Address", lines: [`${location.building}, ${location.suite}`, `${location.street}, ${location.area}`] },
  { icon: Clock, label: "Hours", lines: [contact.hours] },
];

export function LocationHomepage() {
  return (
    <section id="location" aria-labelledby="location-heading" className="bg-white">
      <div className="mx-auto grid max-w-7xl gap-8 px-6 py-16 sm:px-10 lg:grid-cols-12 lg:items-center lg:gap-12 lg:px-12 lg:py-24">
        <div className="lg:col-span-5">
          <h2 id="location-heading" className="text-3xl font-semibold tracking-tight text-ocean-950 sm:text-4xl">
            Visit us in <span className="font-display font-normal italic text-ocean-700">Parklands, Nairobi.</span>
          </h2>

          <address className="mt-8 divide-y divide-[#dbe4ee] border-y border-[#dbe4ee] not-italic">
            {rows.map((row) => (
              <div key={row.label} className="flex gap-4 py-4">
                <row.icon className="mt-0.5 h-5 w-5 shrink-0 text-ocean-700" aria-hidden="true" />
                <p className="text-sm leading-6">
                  <span className="sr-only">{row.label}: </span>
                  {row.lines.map((line, index) => (
                    <span key={line} className={`block ${index === 0 ? "font-semibold text-ocean-950" : "text-ink-muted"}`}>
                      {line}
                    </span>
                  ))}
                </p>
              </div>
            ))}
            <div className="flex flex-col gap-3 py-4 text-sm sm:flex-row sm:gap-8">
              <a href={`tel:${contact.phone}`} className="inline-flex items-center gap-4 font-medium text-ocean-950 hover:text-ocean-700">
                <Phone className="h-5 w-5 text-ocean-700" aria-hidden="true" />
                {contact.phoneDisplay}
              </a>
              <a href={`mailto:${contact.email}`} className="inline-flex min-w-0 items-center gap-4 font-medium text-ocean-950 hover:text-ocean-700">
                <Mail className="h-5 w-5 shrink-0 text-ocean-700" aria-hidden="true" />
                <span className="truncate">{contact.email}</span>
              </a>
            </div>
          </address>

          <div className="mt-8 flex flex-wrap gap-3">
            <a href={directionsUrl} target="_blank" rel="noreferrer" className="glass-blue-button inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-semibold">
              <Navigation className="h-4 w-4" aria-hidden="true" />
              Get directions
              <span className="sr-only">(opens Google Maps in a new tab)</span>
            </a>
            <a href={mapsUrl} target="_blank" rel="noreferrer" className="glass-white-button inline-flex items-center justify-center rounded-full px-6 py-3 text-sm font-semibold">
              Open in Google Maps
              <span className="sr-only">(opens in a new tab)</span>
            </a>
          </div>
        </div>

        <div className="lg:col-span-7">
          <LocationMapPreview className="h-[320px] sm:h-[400px] lg:h-[480px]" />
        </div>
      </div>
    </section>
  );
}
