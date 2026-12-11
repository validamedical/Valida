import { after, NextResponse } from "next/server";
import { getCustomer } from "@/lib/customers/customerSession";
import { sendEnquiryConfirmation } from "@/lib/email/customerEmails";
import { toEnquiryValues, validateEnquiry } from "@/lib/enquiries/enquiryForm";
import { saveEnquiry, sendEnquiryNotification } from "@/lib/enquiries/saveEnquiry";
import { newReference } from "@/lib/reference";
import { isRateLimited, requestIpHash, TOO_MANY_MESSAGE } from "@/lib/security/requestGuard";

export async function POST(request: Request) {
  let input: Record<string, unknown> | null;
  try {
    input = await request.json();
  } catch {
    return NextResponse.json({ error: "Please check the highlighted fields." }, { status: 400 });
  }

  // Honeypot: real people never see or fill this field. Pretend it worked.
  if (typeof input?.website === "string" && input.website.trim()) return NextResponse.json({ reference: newReference("ENQ") });

  const values = toEnquiryValues(input);
  const errors = validateEnquiry(values);
  if (Object.keys(errors).length > 0) return NextResponse.json({ error: "Please check the highlighted fields.", errors }, { status: 400 });

  const ipHash = await requestIpHash();
  if (await isRateLimited("enquiries", ipHash)) return NextResponse.json({ error: TOO_MANY_MESSAGE }, { status: 429 });

  const reference = newReference("ENQ");
  try {
    // No account needed; if the visitor happens to be signed in, it also shows in their account.
    const customer = await getCustomer();
    await saveEnquiry(values, reference, ipHash, customer?.userId ?? null);
  } catch (error) {
    console.error("Enquiry could not be saved", error);
    try {
      await sendEnquiryNotification(values, reference);
      return NextResponse.json({ reference });
    } catch (emailError) {
      console.error("Enquiry email failed too", emailError);
      return NextResponse.json({ error: "Your enquiry could not be sent online right now." }, { status: 503 });
    }
  }

  after(async () => {
    try {
      await sendEnquiryNotification(values, reference);
    } catch (error) {
      console.error(`Enquiry ${reference} saved, but the team email was not sent`, error);
    }
    await sendEnquiryConfirmation(values, reference);
  });
  return NextResponse.json({ reference });
}
