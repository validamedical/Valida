import "server-only";
import type { TrackedOrder } from "@/lib/orders/trackOrder";
import { createAdminClient } from "@/lib/supabase/admin";

export type CustomerEnquiry = { reference: string; topic: string; status: string; createdAt: string };

/** The customer's orders, newest first, with items and status history. Customer-facing fields only. */
export async function listCustomerOrders(userId: string): Promise<TrackedOrder[]> {
  const supabase = createAdminClient();
  const { data: orders, error } = await supabase
    .from("orders")
    .select("id, reference, created_at, status, customer_update, delivery_town, purchase_total, hire_total, estimated_total")
    .eq("customer_user_id", userId)
    .order("created_at", { ascending: false })
    .limit(100);
  if (error) throw error;
  if (!orders?.length) return [];

  const ids = orders.map((order) => order.id);
  const [items, history] = await Promise.all([
    supabase.from("order_items").select("order_id, position, product_title, mode, quantity, duration, hire_unit, line_total").in("order_id", ids).order("position"),
    supabase.from("order_status_events").select("order_id, status, created_at").in("order_id", ids).order("created_at"),
  ]);
  if (items.error) throw items.error;
  if (history.error) throw history.error;

  return orders.map((order) => ({
    reference: order.reference,
    createdAt: order.created_at,
    status: order.status,
    customerUpdate: order.customer_update,
    deliveryTown: order.delivery_town,
    purchaseTotal: Number(order.purchase_total),
    hireTotal: Number(order.hire_total),
    estimatedTotal: Number(order.estimated_total),
    items: (items.data ?? [])
      .filter((item) => item.order_id === order.id)
      .map((item) => ({ title: item.product_title, mode: item.mode, quantity: item.quantity, duration: item.duration, hireUnit: item.hire_unit, lineTotal: Number(item.line_total) })),
    history: (history.data ?? []).filter((event) => event.order_id === order.id).map((event) => ({ status: event.status, at: event.created_at })),
  }));
}

/** Enquiries the customer sent while signed in. */
export async function listCustomerEnquiries(userId: string): Promise<CustomerEnquiry[]> {
  const { data, error } = await createAdminClient()
    .from("enquiries")
    .select("reference, topic_label, status, created_at")
    .eq("customer_user_id", userId)
    .order("created_at", { ascending: false })
    .limit(50);
  if (error) throw error;
  return (data ?? []).map((row) => ({ reference: row.reference, topic: row.topic_label, status: row.status, createdAt: row.created_at }));
}
