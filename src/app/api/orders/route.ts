import { after, NextResponse } from "next/server";
import { getCustomer } from "@/lib/customers/customerSession";
import { sendOrderConfirmation } from "@/lib/email/customerEmails";
import { priceOrder, sanitizeLines, toOrderContact, validateOrderContact } from "@/lib/orders/orderPricing";
import { saveOrder } from "@/lib/orders/saveOrder";
import { sendOrderNotification } from "@/lib/orders/sendOrder";
import { newReference } from "@/lib/reference";
import { isRateLimited, requestIpHash, TOO_MANY_MESSAGE } from "@/lib/security/requestGuard";

export async function POST(request: Request) {
  let input: Record<string, unknown> | null;
  try {
    input = await request.json();
  } catch {
    return NextResponse.json({ error: "Please check your order and details." }, { status: 400 });
  }

  // Honeypot: real people never see or fill this field. Pretend it worked.
  if (typeof input?.website === "string" && input.website.trim()) return NextResponse.json({ reference: newReference("ORD") });

  // Online orders need a signed-in, verified customer account; the order is saved to it.
  const customer = await getCustomer();
  if (!customer) return NextResponse.json({ error: "Sign in to your account to send this order.", needsAccount: true }, { status: 401 });

  // Prices are always recalculated here from the catalogue, never taken from the browser.
  const order = priceOrder(sanitizeLines(input?.lines));
  if (order.lines.length === 0) return NextResponse.json({ error: "Your order is empty." }, { status: 400 });

  // Confirmations and updates go to the account's verified email address.
  const contact = { ...toOrderContact(input?.contact), email: customer.email };
  const errors = validateOrderContact(contact);
  if (Object.keys(errors).length > 0) {
    return NextResponse.json({ error: "Please check your details.", errors }, { status: 400 });
  }

  const ipHash = await requestIpHash();
  if (await isRateLimited("orders", ipHash)) return NextResponse.json({ error: TOO_MANY_MESSAGE }, { status: 429 });

  const reference = newReference("ORD");
  try {
    await saveOrder(order, contact, reference, ipHash, customer.userId);
  } catch (error) {
    // The database is the record; if it is unavailable, the email alone still gets the order to the team.
    console.error("Order could not be saved", error);
    try {
      await sendOrderNotification(order, contact, reference);
      return NextResponse.json({ reference, total: order.total, trackable: false });
    } catch (emailError) {
      console.error("Order email failed too", emailError);
      return NextResponse.json({ error: "The order could not be sent right now." }, { status: 503 });
    }
  }

  after(async () => {
    try {
      await sendOrderNotification(order, contact, reference);
    } catch (error) {
      console.error(`Order ${reference} saved, but the team email was not sent`, error);
    }
    await sendOrderConfirmation(order, contact, reference);
  });
  return NextResponse.json({ reference, total: order.total, trackable: true });
}
