"use server";

import { after } from "next/server";
import { renderBrandedEmail } from "@/lib/email/emailTemplate";
import { sendTeamEmailQuietly, siteUrl } from "@/lib/email/sendEmail";
import { isRateLimited, requestIpHash, TOO_MANY_MESSAGE } from "@/lib/security/requestGuard";
import { createAdminClient } from "@/lib/supabase/admin";
import { NAME_STYLES, REVIEW_LIMITS, REVIEW_SERVICES, REVIEW_HIGHLIGHTS, displayName, type NameStyle } from "@/lib/reviews/reviewOptions";

export type ReviewInput = {
  rating: number;
  service: string;
  highlights: string[];
  body: string;
  name: string;
  nameStyle: NameStyle;
  consent: boolean;
  /** Hidden field; people never fill it, bots usually do. */
  website?: string;
};

export type ReviewResult = { ok: true } | { ok: false; message: string; errors?: Record<string, string> };

/**
 * Saves a website review as 'pending' for the team to moderate.
 * Public endpoint: everything is validated here, whatever the client sent.
 */
export async function submitReview(input: ReviewInput): Promise<ReviewResult> {
  // Bots that fill the hidden field get a quiet success and nothing is stored.
  if (typeof input?.website === "string" && input.website.trim() !== "") return { ok: true };

  const errors: Record<string, string> = {};
  const rating = Number(input?.rating);
  const service = String(input?.service ?? "").trim();
  const body = String(input?.body ?? "").trim();
  const name = String(input?.name ?? "").trim().replace(/\s+/g, " ");
  const nameStyle = input?.nameStyle;
  const highlights = Array.isArray(input?.highlights) ? input.highlights.filter((item) => REVIEW_HIGHLIGHTS.includes(item)) : [];

  if (!Number.isInteger(rating) || rating < 1 || rating > 5) errors.rating = "Choose a star rating.";
  if (!REVIEW_SERVICES.includes(service)) errors.service = "Choose the service you used.";
  if (body.length < REVIEW_LIMITS.minBody) errors.text = `Write at least ${REVIEW_LIMITS.minBody} characters.`;
  if (body.length > REVIEW_LIMITS.maxBody) errors.text = `Keep your review under ${REVIEW_LIMITS.maxBody} characters.`;
  if (!NAME_STYLES.includes(nameStyle)) errors.name = "Choose how your name is shown.";
  if (nameStyle !== "anonymous" && !name) errors.name = "Add your name, or choose to stay anonymous.";
  if (name.length > REVIEW_LIMITS.maxName) errors.name = "That name is too long.";
  if (input?.consent !== true) errors.consent = "Please confirm so we can publish your review.";

  if (Object.keys(errors).length > 0) return { ok: false, message: "Please check the highlighted fields.", errors };

  const ipHash = await requestIpHash();
  if (await isRateLimited("reviews", ipHash)) return { ok: false, message: TOO_MANY_MESSAGE };

  try {
    const supabase = createAdminClient();
    const { error } = await supabase.from("reviews").insert({
      rating,
      service,
      highlights,
      body,
      reviewer_name: name || null,
      display_name: displayName(name, nameStyle),
      name_style: nameStyle,
      consent_to_publish: true,
      ip_hash: ipHash,
    });
    if (error) throw error;

    const email = renderBrandedEmail({
      eyebrow: "Review moderation",
      title: "New review awaiting approval",
      greeting: "A visitor has submitted a review for the Valida Medical team.",
      intro: "Review the feedback below and approve or reject it from the admin workspace before it appears on the website.",
      rows: [
        ["Rating", `${rating}/5`],
        ["Service", service],
        ["Shown as", displayName(name, nameStyle)],
        ...(highlights.length ? ([["Highlights", highlights.join(", ")] as [string, string]] as [string, string][]) : []),
        ["Review", body],
      ],
      note: "This review is pending moderation and is not published yet.",
      action: { label: "Open reviews in admin", href: siteUrl("/admin/reviews") },
    });
    after(() =>
      sendTeamEmailQuietly({
        inbox: "reviews",
        subject: `New ${rating}-star website review waiting for approval`,
        text: email.text,
        html: email.html,
      }),
    );
    return { ok: true };
  } catch (error) {
    console.error("submitReview failed", error);
    return { ok: false, message: "We couldn't send your review just now. Please try again in a moment." };
  }
}
