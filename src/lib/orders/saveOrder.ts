import "server-only";

import type { OrderContact, PricedOrder } from "@/lib/orders/orderPricing";
import { createAdminClient } from "@/lib/supabase/admin";

const digits = (value: string) => value.replace(/\D/g, "");

/** Store a validated, server-priced order and its lines. Throws if it could not be saved. */
export async function saveOrder(order: PricedOrder, contact: OrderContact, reference: string, ipHash: string, customerUserId: string) {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("orders")
    .insert({
      reference,
      customer_name: contact.name,
      customer_phone: contact.phone,
      customer_phone_digits: digits(contact.phone),
      customer_email: contact.email || null,
      delivery_town: contact.town,
      notes: contact.notes || null,
      item_count: order.itemCount,
      purchase_total: order.purchaseTotal,
      hire_total: order.hireTotal,
      estimated_total: order.total,
      ip_hash: ipHash,
      customer_user_id: customerUserId,
    })
    .select("id")
    .single();
  if (error) throw error;

  const { error: itemsError } = await supabase.from("order_items").insert(
    order.lines.map((line, index) => ({
      order_id: data.id,
      position: index + 1,
      product_id: line.productId,
      product_title: line.product.title,
      mode: line.mode,
      quantity: line.quantity,
      duration: line.duration,
      hire_unit: line.mode === "hire" ? (line.hireUnit ?? null) : null,
      unit_price: line.unitPrice,
      line_total: line.total,
      bulk_applied: line.bulkApplied,
    })),
  );
  if (itemsError) {
    // Don't leave an order without its lines.
    await supabase.from("orders").update({ status: "cancelled", staff_note: "Lines could not be saved; check the email copy." }).eq("id", data.id);
    throw itemsError;
  }
}
