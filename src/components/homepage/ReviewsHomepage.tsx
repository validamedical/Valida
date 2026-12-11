import { ArrowUpRight, Check, Star } from "lucide-react";
import { GiveReviewDialog } from "@/components/homepage/GiveReviewDialog";
import { ReviewLinkCopy } from "@/components/homepage/ReviewLinkCopy";
import { ReviewsTrack } from "@/components/homepage/ReviewsTrack";
import { LiveRefresh } from "@/components/realtime/LiveRefresh";
import { siteConfig } from "@/config/site";
import { getApprovedReviews, type WebsiteReview } from "@/lib/reviews/approvedReviews";
import { REVIEWS_TOPIC } from "@/lib/realtime/topics";

type Review = {
  name: string;
  detail: string;
  initials: string;
  text: string[];
  href: string;
};

type OwnerReply = {
  date: string;
  text: string;
};

const featuredReview: Review & { reply: OwnerReply } = {
  name: "Koi",
  detail: "Local Guide · 5 days ago",
  initials: "K",
  text: [
    "I wholeheartedly recommend Sam for his exceptional physiotherapy services, professionalism and genuine compassion.",
    "Sam was my mother’s physiotherapist from the very beginning of her recovery following a stroke. He demonstrated exceptional dedication by visiting her daily, including weekends, to provide consistent physiotherapy and support her rehabilitation.",
    "What truly stood out was his personal approach, patience and ability to motivate her. He built a wonderful relationship with my mother, making her feel comfortable, encouraged and confident throughout her recovery.",
  ],
  href: "https://share.google/spgZHIF1hTT3rMYCW",
  reply: {
    date: "5 days ago",
    text: "Thank you so much for your kind words and heartfelt recommendation. It was truly an honour to be part of your mother’s recovery journey. We sincerely appreciate your trust and support.",
  },
};

const reviews: Review[] = [
  {
    name: "Zainab Baya",
    detail: "1 review · 2 days ago",
    initials: "ZB",
    text: ["Efficient service and empathy, the therapist was always on time. He was patient with me and encouraged me."],
    href: "https://share.google/dtE2qx5c0sbjqLr4c",
  },
  {
    name: "Phanice Asiko",
    detail: "1 review · 4 days ago",
    initials: "PA",
    text: ["Excellent customer service. I would recommend."],
    href: "https://share.google/k4bUTGou0Qrb0u6ZW",
  },
  {
    name: "Alastair Campbell",
    detail: "7 reviews · 5 days ago",
    initials: "AC",
    text: ["Good post op physio."],
    href: "https://share.google/GlDVL1HZORvxC9RTy",
  },
];

/** Every review shown here is a 5-star Google review. */
const allReviews = [featuredReview, ...reviews];
const googleSearchUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${siteConfig.name} ${siteConfig.location.mapsQuery}`)}`;

export function GoogleMark({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
      <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
      <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" />
      <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
    </svg>
  );
}

function Stars({ size = "h-4 w-4", rating = 5 }: { size?: string; rating?: number }) {
  return (
    <span role="img" className="inline-flex gap-0.5" aria-label={`Rated ${rating} out of 5 stars`}>
      {Array.from({ length: 5 }, (_, index) => (
        <Star key={index} className={`${size} ${index < rating ? "fill-[#FBBC04] text-[#FBBC04]" : "fill-[#dbe4ee] text-[#dbe4ee]"}`} aria-hidden="true" />
      ))}
    </span>
  );
}

const reviewDate = new Intl.DateTimeFormat("en-GB", { month: "short", year: "numeric", timeZone: "Africa/Nairobi" });

/** A review left on this website and approved by the team. */
function WebsiteReviewCard({ review }: { review: WebsiteReview }) {
  const initials = review.displayName === "Anonymous" ? "A" : review.displayName.replace(/[^A-Za-z ]/g, "").split(" ").filter(Boolean).map((part) => part[0]).join("").slice(0, 2).toUpperCase() || "V";
  return (
    <figure className="flex h-full flex-col rounded-[20px] border border-[#dbe4ee] bg-white p-5 shadow-[0_8px_24px_rgba(15,47,74,0.05)]">
      <div className="flex items-center justify-between gap-3">
        <Stars rating={review.rating} />
        <span className="rounded-full bg-ocean-50 px-2.5 py-1 text-[11px] font-medium text-ocean-800 ring-1 ring-ocean-200">On our website</span>
      </div>
      <blockquote className="mt-3 line-clamp-4 flex-1 text-sm leading-6 text-ocean-900">&ldquo;{review.body}&rdquo;</blockquote>
      <figcaption className="mt-4 flex items-center gap-2.5 border-t border-[#dbe4ee] pt-4">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-ocean-100 text-xs font-semibold text-ocean-800" aria-hidden="true">
          {initials}
        </span>
        <span className="min-w-0">
          <span className="block truncate text-sm font-semibold text-ocean-950">{review.displayName}</span>
          <span className="block truncate text-xs text-ink-muted">
            {review.service} · {reviewDate.format(new Date(review.createdAt))}
          </span>
        </span>
      </figcaption>
    </figure>
  );
}

function ReviewCard({ review, replied = false }: { review: Review; replied?: boolean }) {
  return (
    <figure className="flex h-full flex-col rounded-[20px] border border-[#dbe4ee] bg-white p-5 shadow-[0_8px_24px_rgba(15,47,74,0.05)]">
      <div className="flex items-center justify-between gap-3">
        <Stars />
        <GoogleMark className="h-4 w-4 shrink-0" />
      </div>
      {/* Long reviews are trimmed to a few lines; the full text is on Google. */}
      <blockquote className="mt-3 line-clamp-4 flex-1 text-sm leading-6 text-ocean-900">&ldquo;{review.text.join(" ")}&rdquo;</blockquote>
      {replied ? (
        <p className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-ocean-700">
          <Check className="h-3.5 w-3.5" aria-hidden="true" />
          {siteConfig.name} replied
        </p>
      ) : null}
      <figcaption className="mt-4 flex items-center justify-between gap-3 border-t border-[#dbe4ee] pt-4">
        <span className="flex min-w-0 items-center gap-2.5">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-ocean-700 text-xs font-semibold text-white" aria-hidden="true">
            {review.initials}
          </span>
          <span className="min-w-0">
            <span className="block truncate text-sm font-semibold text-ocean-950">{review.name}</span>
            <span className="block truncate text-xs text-ink-muted">{review.detail}</span>
          </span>
        </span>
        <a href={review.href} target="_blank" rel="noreferrer" aria-label={`Read ${review.name}'s review on Google (opens in a new tab)`} className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#c3d0dd] text-ocean-700 transition-colors hover:border-ocean-700 hover:bg-ocean-700 hover:text-white">
          <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
        </a>
      </figcaption>
    </figure>
  );
}

export async function ReviewsHomepage() {
  const websiteReviews = await getApprovedReviews(4);

  return (
    <section id="reviews" aria-labelledby="reviews-heading" className="border-t border-ocean-100 bg-ocean-50/50">
      {/* Approved reviews appear without a reload. */}
      <LiveRefresh topic={REVIEWS_TOPIC} />
      <div className="mx-auto max-w-7xl px-6 py-16 sm:px-10 lg:px-12 lg:py-20">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h2 id="reviews-heading" className="text-3xl font-semibold tracking-tight text-ocean-950 sm:text-4xl">
              Reviews on <span className="font-display font-normal italic text-ocean-700">Google</span>
            </h2>
            <a href={googleSearchUrl} target="_blank" rel="noreferrer" className="group mt-3 inline-flex items-center gap-2 text-sm text-ink-muted hover:text-ocean-950">
              <GoogleMark className="h-4 w-4" />
              <span className="font-semibold text-ocean-950">5.0</span>
              <Stars size="h-3.5 w-3.5" />
              <span>· {allReviews.length} reviews</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="sr-only">(see all on Google Maps, opens in a new tab)</span>
            </a>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <GiveReviewDialog label="Give us your review" triggerClassName="glass-blue-button inline-flex items-center gap-2 rounded-full px-5 py-3 text-sm font-semibold" />
            <a href={googleSearchUrl} target="_blank" rel="noreferrer" className="glass-white-button inline-flex items-center gap-2 rounded-full px-5 py-3 text-sm font-semibold">
              <GoogleMark className="h-4 w-4" />
              Review us on Google
              <span className="sr-only">(opens in a new tab)</span>
            </a>
          </div>
        </div>
        <ReviewLinkCopy />

        {/* One compact row: moves on its own (and swipes) on phones, a grid on larger screens. */}
        <ReviewsTrack>
          {allReviews.map((review) => (
            <li key={review.name} className="snap-start">
              <ReviewCard review={review} replied={review === featuredReview} />
            </li>
          ))}
          {websiteReviews.map((review) => (
            <li key={review.id} className="snap-start">
              <WebsiteReviewCard review={review} />
            </li>
          ))}
        </ReviewsTrack>
      </div>
    </section>
  );
}
