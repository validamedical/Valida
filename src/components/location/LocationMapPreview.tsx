import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { LocationMap, mapsUrl } from "@/components/location/LocationMap";
import { siteConfig } from "@/config/site";

const { location } = siteConfig;
const centre = "absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full";

/**
 * A still map with a glowing circle on the clinic. Google centres the embed on
 * the pin, so the marker is drawn at the map's centre; the map itself can't be
 * dragged (that would move the pin away from the marker), and the whole preview
 * opens Google Maps instead.
 */
export function LocationMapPreview({ className = "" }: { className?: string }) {
  return (
    <a
      href={mapsUrl}
      target="_blank"
      rel="noreferrer"
      aria-label={`Open ${siteConfig.name} at ${location.building} in Google Maps (opens in a new tab)`}
      className={`group relative block overflow-hidden rounded-[28px] shadow-[0_24px_60px_rgba(15,47,74,0.16)] ring-1 ring-[#dbe4ee] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ocean-300 ${className}`}
    >
      <LocationMap preview framed={false} className="h-full rounded-none [&_iframe]:saturate-[0.8]" />

      {/* Soft wash so the marker and labels stand out from the street detail. */}
      <span className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0,transparent_30%,rgba(15,47,74,0.12)_100%)]" aria-hidden="true" />

      {/* Glowing location marker, centred on Google's pin. */}
      <span className="pointer-events-none absolute inset-0" aria-hidden="true">
        <span className={`${centre} h-48 w-48 bg-[#2d7fd8]/20 blur-2xl`} />
        <span className={`${centre} h-24 w-24 bg-[#2d7fd8]/30 motion-safe:animate-ping`} />
        <span className={`${centre} h-24 w-24 bg-[#2d7fd8]/20 [animation-delay:700ms] motion-safe:animate-ping`} />
        {/* Google's red pin stands inside this ring, its tip on the centre. */}
        <span className={`${centre} h-16 w-16 border-2 border-[#2d7fd8] bg-white/10 shadow-[0_0_28px_8px_rgba(45,127,216,0.4),inset_0_0_14px_rgba(45,127,216,0.35)]`} />

        {/* Name tag above the pin. */}
        <span className="absolute left-1/2 top-1/2 flex -translate-x-1/2 -translate-y-[calc(100%+64px)] items-center gap-2 whitespace-nowrap rounded-full bg-white py-1.5 pl-1.5 pr-4 shadow-[0_10px_30px_rgba(15,47,74,0.25)]">
          <span className="flex h-7 w-7 items-center justify-center rounded-full border border-ocean-200 bg-white p-0.5">
            <Image src="/logo.svg" alt="" width={24} height={25} className="h-auto w-full" />
          </span>
          <span className="text-left leading-tight">
            <span className="block text-xs font-semibold text-ocean-950">{siteConfig.name}</span>
            <span className="block text-[11px] text-ink-muted">{location.suite}</span>
          </span>
        </span>
      </span>

      <span className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 bg-gradient-to-t from-[#0f2f4a]/80 via-[#0f2f4a]/30 to-transparent px-4 pb-4 pt-14 text-white sm:px-5 sm:pb-5">
        <span className="min-w-0 text-sm leading-5">
          <span className="block font-semibold">{location.building}</span>
          <span className="block truncate text-white/75">
            {location.street}, {location.area.split(",")[0]}
          </span>
        </span>
        <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-white px-3.5 py-2 text-xs font-semibold text-ocean-900 shadow-sm transition-colors group-hover:bg-ocean-700 group-hover:text-white">
          Open map
          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
        </span>
      </span>
    </a>
  );
}
