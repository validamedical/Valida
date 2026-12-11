import "server-only";

import { renderBrandedEmail } from "@/lib/email/emailTemplate";
import { sendTeamEmail, siteUrl } from "@/lib/email/sendEmail";
import { formatKsh, lineSummary, type OrderContact, type PricedOrder } from "@/lib/orders/orderPricing";

/** Email a validated, server-priced order request to the team inbox. Throws if it could not be sent. */
export async function sendOrderNotification(order: PricedOrder, contact: OrderContact, reference: string) {
  const itemSummary = order.lines.map((line) => `${line.product.title}\n${lineSummary(line)} = ${formatKsh(line.total)}`).join("\n\n");
  const rows: [string, string][] = [
    ["Customer", contact.name],
    ["Phone", contact.phone],
    ...(contact.email ? ([["Email", contact.email]] as [string, string][]) : []),
    ["Delivery area", contact.town],
    ["Items", itemSummary],
    ...(order.purchaseTotal > 0 ? ([["Purchase subtotal", formatKsh(order.purchaseTotal)]] as [string, string][]) : []),
    ...(order.hireTotal > 0 ? ([["Hire subtotal", formatKsh(order.hireTotal)]] as [string, string][]) : []),
    ["Estimated total", formatKsh(order.total)],
    ...(contact.notes ? ([["Customer notes", contact.notes]] as [string, string][]) : []),
  ];
  const email = renderBrandedEmail({
    eyebrow: "New order request",
    title: "Equipment order received",
    greeting: "A customer has submitted a new order request.",
    intro: "Review the details below, confirm availability and follow up with the customer before payment or delivery is arranged.",
    reference,
    rows,
    action: { label: "Open admin workspace", href: siteUrl(`/admin/orders?status=all`) },
  });

  await sendTeamEmail({
    inbox: "orders",
    replyTo: contact.email || undefined,
    subject: `Equipment order ${reference}: ${order.itemCount} item${order.itemCount === 1 ? "" : "s"}, est. ${formatKsh(order.total)}`,
    text: email.text,
    html: email.html,
  });
}
