import { GoogleMapsEmbed } from "@next/third-parties/google";
import { siteConfig } from "@/config/site";

const { location } = siteConfig;
const query = encodeURIComponent(location.mapsQuery);
const pin = encodeURIComponent(location.coordinates);

export const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${query}`;
export const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${pin}`;

// Optional: a browser key restricted to the Maps Embed API and this site's domain.
// Without it, the keyless Google Maps embed is used, pinned by coordinates.
const embedKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_EMBED_KEY;

type LocationMapProps = {
  className?: string;
  /** Adds the border and shadow used when the map sits inside a card; turn it off for full-width bands. */
  framed?: boolean;
  /**
   * A still preview: the map can't be dragged or focused, so overlays drawn at its
   * centre (where Google places the pin) stay on the location. Wrap it in a link.
   */
  preview?: boolean;
};

export function LocationMap({ className = "rounded-2xl", framed = true, preview = false }: LocationMapProps) {
  const title = `Map showing ${location.building}, ${location.street}, Nairobi`;
  const embed = embedKey ? (
    <GoogleMapsEmbed apiKey={embedKey} mode="place" q={location.mapsQuery} zoom="17" region="KE" loading="lazy" allowfullscreen />
  ) : (
    <iframe title={title} src={`https://maps.google.com/maps?q=${pin}&z=17&hl=en&output=embed`} loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen />
  );

  return (
    <div
      className={`relative overflow-hidden bg-ocean-100 ${framed ? "border border-ocean-200 shadow-[0_10px_30px_rgba(45,127,216,0.08)]" : ""} [&_div]:h-full [&_iframe]:block [&_iframe]:h-full [&_iframe]:w-full [&_iframe]:border-0 ${className}`}
    >
      {preview ? (
        <div inert className="pointer-events-none h-full">
          {embed}
        </div>
      ) : (
        embed
      )}
    </div>
  );
}
