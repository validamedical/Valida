import "server-only";

import { renderBrandedEmail } from "@/lib/email/emailTemplate";
import { sendTeamEmail, siteUrl } from "@/lib/email/sendEmail";
import type { ReferralValues } from "@/lib/referrals/referralOptions";

const orNone = (value: string) => value || "Not provided";

/** Email a validated referral to the team inbox. Throws if it could not be sent. */
export async function sendReferralNotification(referral: ReferralValues, reference: string) {
  const urgent = referral.urgency.startsWith("Urgent");
  const email = renderBrandedEmail({
    eyebrow: urgent ? "Urgent referral" : "New patient referral",
    title: urgent ? "Referral needs a quick response" : "Patient referral received",
    greeting: "A referrer has submitted a request for support.",
    intro: "Review the referral details below and contact the referrer to agree the next step. No clinical documents were collected through this form.",
    reference,
    rows: [
      ["When support is needed", `${referral.urgency}${referral.timingNote ? ` (${referral.timingNote})` : ""}`],
      ["Referrer type", referral.referrerType],
      ["Referrer", referral.referrerName],
      ["Organisation or relationship", referral.organisation],
      ["Phone", referral.referrerPhone],
      ["Email", orNone(referral.referrerEmail)],
      ["Patient initials", referral.patientInitials],
      ["Patient age", orNone(referral.patientAge)],
      ["Town or area", referral.location],
      ["Current setting", referral.setting],
      ["Expected discharge", orNone(referral.dischargeDate)],
      ["Caregiver contact", orNone([referral.caregiverName, referral.caregiverPhone].filter(Boolean).join(", "))],
      ["Services requested", referral.services.join(", ")],
      ["Support location", referral.supportLocation],
      ["Reason for referral", referral.reason],
    ],
    note: "Ask the referrer for clinical documents through the secure route. Do not request them by replying to this email.",
    action: { label: "Open referrals in admin", href: siteUrl("/admin/referrals") },
  });

  await sendTeamEmail({
    inbox: "referrals",
    replyTo: referral.referrerEmail || undefined,
    subject: `${urgent ? "URGENT " : ""}Patient referral ${reference} (${referral.services[0]}${referral.services.length > 1 ? ` +${referral.services.length - 1}` : ""})`,
    text: email.text,
    html: email.html,
  });
}
