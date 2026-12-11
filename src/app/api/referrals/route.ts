import { after, NextResponse } from "next/server";
import { sendReferralConfirmation } from "@/lib/email/customerEmails";
import { newReference } from "@/lib/reference";
import { toReferralValues, validateReferral } from "@/lib/referrals/referralOptions";
import { saveReferral } from "@/lib/referrals/saveReferral";
import { sendReferralNotification } from "@/lib/referrals/sendReferral";
import { isRateLimited, requestIpHash, TOO_MANY_MESSAGE } from "@/lib/security/requestGuard";

export async function POST(request: Request) {
  let input: unknown;
  try {
    input = await request.json();
  } catch {
    return NextResponse.json({ error: "Please complete the required referral details." }, { status: 400 });
  }

  // Honeypot: real people never see or fill this field. Pretend it worked.
  const trap = (input as Record<string, unknown> | null)?.website;
  if (typeof trap === "string" && trap.trim()) return NextResponse.json({ reference: newReference("VLD") });

  const referral = toReferralValues(input);
  const errors = validateReferral(referral);
  if (Object.keys(errors).length > 0) {
    return NextResponse.json({ error: "Please complete the required referral details.", errors }, { status: 400 });
  }

  const ipHash = await requestIpHash();
  if (await isRateLimited("referrals", ipHash)) return NextResponse.json({ error: TOO_MANY_MESSAGE }, { status: 429 });

  const reference = newReference("VLD");
  try {
    await saveReferral(referral, reference, ipHash);
  } catch (error) {
    // If the database is unavailable, the email alone still gets the referral to the team.
    console.error("Referral could not be saved", error);
    try {
      await sendReferralNotification(referral, reference);
      return NextResponse.json({ reference });
    } catch (emailError) {
      console.error("Referral email failed too", emailError);
      return NextResponse.json({ error: "The referral could not be sent right now." }, { status: 503 });
    }
  }

  after(async () => {
    try {
      await sendReferralNotification(referral, reference);
    } catch (error) {
      console.error(`Referral ${reference} saved, but the team email was not sent`, error);
    }
    await sendReferralConfirmation(referral, reference);
  });
  return NextResponse.json({ reference });
}
