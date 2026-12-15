import { Star } from "lucide-react";
import Image from "next/image";
import { GiveReviewDialog } from "@/components/homepage/GiveReviewDialog";
import { GoogleMark } from "@/components/homepage/GoogleMark";
import { GoogleReviewsWidget } from "@/components/homepage/GoogleReviewsWidget";
import { ReviewLinkCopy } from "@/components/homepage/ReviewLinkCopy";
import { ReviewsTrack } from "@/components/homepage/ReviewsTrack";
import { LiveRefresh } from "@/components/realtime/LiveRefresh";
import { siteConfig } from "@/config/site";
import { getApprovedReviews, type WebsiteReview } from "@/lib/reviews/approvedReviews";
import { REVIEWS_TOPIC } from "@/lib/realtime/topics";

function Stars({ rating }: { rating: number }) {
  return (
    <span role="img" className="inline-flex gap-0.5" aria-label={`Rated ${rating} out of 5 stars`}>
      {Array.from({ length: 5 }, (_, index) => (
        <Star key={index} className={`h-3.5 w-3.5 ${index < rating ? "fill-[#FBBC04] text-[#FBBC04]" : "fill-[#dbe4ee] text-[#dbe4ee]"}`} aria-hidden="true" />
      ))}
    </span>
  );
}

const reviewDate = new Intl.DateTimeFormat("en-GB", { month: "short", year: "numeric", timeZone: "Africa/Nairobi" });

/** A review left on this website and approved by the team, the same size and shape as RepU's Google review cards. */
function WebsiteReviewCard({ review }: { review: WebsiteReview }) {
  const initials = review.displayName === "Anonymous" ? "A" : review.displayName.replace(/[^A-Za-z ]/g, "").split(" ").filter(Boolean).map((part) => part[0]).join("").slice(0, 2).toUpperCase() || "V";
  return (
    <figure className="flex h-full w-[300px] shrink-0 flex-col rounded-[14px] border border-[#e8eaed] bg-white p-3.5">
      {/* Same top line as the Google cards, so names, stars and text line up across the row. */}
      <div className="flex items-center gap-2">
        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-[#dadce0] bg-white" aria-hidden="true">
          <Image src="/logo-mark.svg" alt="" width={16} height={14} className="h-auto w-4" />
        </span>
        <span className="truncate text-sm font-semibold text-ocean-950">{siteConfig.name}</span>
      </div>
      <figcaption className="mt-3 flex items-center gap-2.5">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-ocean-100 text-xs font-semibold text-ocean-800" aria-hidden="true">
          {initials}
        </span>
        <span className="min-w-0">
          <span className="block truncate text-sm font-semibold text-ocean-950">{review.displayName}</span>
          <span className="mt-0.5 flex items-center gap-2 text-xs text-ink-muted">
            <Stars rating={review.rating} />
            {reviewDate.format(new Date(review.createdAt))}
          </span>
        </span>
      </figcaption>
      <blockquote className="mt-2.5 line-clamp-5 flex-1 text-sm leading-[1.5] text-ocean-900">{review.body}</blockquote>
      <p className="mt-3 truncate text-center text-[11px] text-[#64748b]">Website review · {review.service}</p>
    </figure>
  );
}

export async function ReviewsHomepage() {
  const websiteReviews = await getApprovedReviews(4);

  return (
    <section id="reviews" aria-labelledby="reviews-heading" className="border-t border-ocean-100 bg-ocean-50/50">
      {/* Approved website reviews appear without a reload. */}
      <LiveRefresh topic={REVIEWS_TOPIC} />
      <div className="mx-auto max-w-7xl px-6 py-16 sm:px-10 lg:px-12 lg:py-20">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <h2 id="reviews-heading" className="text-3xl font-semibold tracking-tight text-ocean-950 sm:text-4xl">
              What patients and families <span className="font-display font-normal italic text-ocean-700">say</span>
            </h2>
            <p className="mt-3 text-[15px] leading-7 text-ink-muted">Reviews left on Google and on this website, in the words of the people who wrote them.</p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <GiveReviewDialog label="Write a review" triggerClassName="glass-blue-button inline-flex items-center gap-2 rounded-full px-5 py-3 text-sm font-semibold" />
            <a href={siteConfig.reviews.googleUrl} target="_blank" rel="noreferrer" className="glass-white-button inline-flex items-center gap-2 rounded-full px-5 py-3 text-sm font-semibold">
              <GoogleMark className="h-4 w-4" />
              Review us on Google
              <span className="sr-only">(opens in a new tab)</span>
            </a>
          </div>
        </div>

        {/* Google reviews (through RepU) and website reviews in one row. */}
        <ReviewsTrack>
          <li className="shrink-0">
            <GoogleReviewsWidget widgetId={siteConfig.reviews.repuWidgetId} googleUrl={siteConfig.reviews.googleUrl} />
          </li>
          {websiteReviews.length ? (
            <li className="flex shrink-0 gap-3.5 py-2.5 pr-1">
              {websiteReviews.map((review) => (
                <WebsiteReviewCard key={review.id} review={review} />
              ))}
            </li>
          ) : null}
        </ReviewsTrack>

        <ReviewLinkCopy />
      </div>
    </section>
  );
}
