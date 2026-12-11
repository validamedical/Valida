import "server-only";

import { siteConfig } from "@/config/site";
import { renderBrandedEmail } from "@/lib/email/emailTemplate";
import { sendCustomerEmail, siteUrl } from "@/lib/email/sendEmail";
import { buildEnquiry, topicFor, type EnquiryValues } from "@/lib/enquiries/enquiryForm";
import { formatKsh, lineSummary, type OrderContact, type PricedOrder } from "@/lib/orders/orderPricing";
import { ORDER_STATUSES, orderStatusLabel } from "@/lib/orders/orderStatus";
import type { ReferralValues } from "@/lib/referrals/referralOptions";

const { contact, name } = siteConfig;
const firstName = (full: string) => full.trim().split(/\s+/)[0] || "there";

/** Confirmation to the customer after an order request is saved. */
export async function sendOrderConfirmation(order: PricedOrder, customer: OrderContact, reference: string) {
  if (!customer.email) return;
  const rows: [string, string][] = order.lines.map((line) => [line.product.title, `${lineSummary(line)}\n= ${formatKsh(line.total)}`]);
  if (order.purchaseTotal > 0 && order.hireTotal > 0) rows.push(["Purchase subtotal", formatKsh(order.purchaseTotal)], ["Hire subtotal", formatKsh(order.hireTotal)]);
  rows.push(["Estimated total", formatKsh(order.total)], ["Delivery to", customer.town]);

  await sendCustomerEmail({
    to: customer.email,
    replyInbox: "orders",
    subject: `We've received your order request ${reference}`,
    ...renderBrandedEmail({
      eyebrow: "Order received",
      title: "We have your order request",
      greeting: `Hello ${firstName(customer.name)},`,
      intro: `Thank you for your order request. We'll contact you on ${customer.phone} to confirm stock, delivery and the final price before you pay. ${contact.responseTime}.`,
      reference,
      rows,
      note: "Prices are estimates from our website catalogue; nothing is charged until we confirm with you.",
      action: { label: "Follow it in your account", href: siteUrl("/account") },
    }),
  });
}

/** Email to the customer when staff change their order's status. */
export async function sendOrderStatusUpdate({ to, customerName, reference, status, customerUpdate }: { to: string; customerName: string; reference: string; status: string; customerUpdate: string | null }) {
  const hint = ORDER_STATUSES.find((option) => option.value === status)?.hint ?? "";
  await sendCustomerEmail({
    to,
    replyInbox: "orders",
    subject: `Order ${reference}: ${orderStatusLabel(status)}`,
    ...renderBrandedEmail({
      eyebrow: "Order update",
      title: `Order ${reference} has been updated`,
      greeting: `Hello ${firstName(customerName)},`,
      intro: `There's an update on your order: ${orderStatusLabel(status).toLowerCase()}. ${hint}`,
      reference,
      rows: [["Status", orderStatusLabel(status)], ...(customerUpdate ? ([["Message from our team", customerUpdate]] as [string, string][]) : [])],
      action: { label: "See it in your account", href: siteUrl("/account") },
    }),
  });
}

/** Confirmation to the person who sent a contact-form enquiry. */
export async function sendEnquiryConfirmation(values: EnquiryValues, reference: string) {
  if (!values.email) return;
  const topic = topicFor(values)?.label ?? "General question";
  const how = values.replyBy === "Email" ? "by email" : values.replyBy === "WhatsApp" ? `on WhatsApp (${values.phone})` : `by phone (${values.phone})`;
  const { body } = buildEnquiry(values);
  const message = body.split("\nMessage:\n")[1] ?? values.message;

  await sendCustomerEmail({
    to: values.email,
    replyInbox: "enquiries",
    subject: `We've received your enquiry ${reference}`,
    ...renderBrandedEmail({
      eyebrow: "Enquiry received",
      title: "We have your enquiry",
      greeting: `Hello ${firstName(values.fullName)},`,
      intro: `Thank you for contacting ${name}. Your enquiry is with our team and we'll reply ${how}. ${contact.responseTime}.`,
      reference,
      rows: [["About", topic], ["Your message", message.length > 400 ? `${message.slice(0, 400)}...` : message]],
      note: "Please don't send medical records, prescriptions or ID numbers by email. If we need them, we'll explain how to share them securely.",
    }),
  });
}

/** Confirmation to the referrer. Contains no patient details. */
export async function sendReferralConfirmation(referral: ReferralValues, reference: string) {
  if (!referral.referrerEmail) return;
  await sendCustomerEmail({
    to: referral.referrerEmail,
    replyInbox: "referrals",
    subject: `Referral received: ${reference}`,
    ...renderBrandedEmail({
      eyebrow: "Referral received",
      title: "Your referral is with our team",
      greeting: `Hello ${firstName(referral.referrerName)},`,
      intro: `Thank you for your referral. Our team will contact you on ${referral.referrerPhone} to arrange the next step${referral.urgency.startsWith("Urgent") ? ", as a priority" : ""}.`,
      reference,
      rows: [["Support requested", referral.services.join(", ")], ["Needed", referral.urgency]],
      note: "For the patient's privacy this email contains no patient details. Please don't reply with clinical documents; we'll explain how to share them securely.",
    }),
  });
}
