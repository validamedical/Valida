"use server";

import { createAdminClient } from "@/lib/supabase/admin";

export type TrackedOrder = {
  reference: string;
  createdAt: string;
  status: string;
  customerUpdate: string | null;
  deliveryTown: string;
  purchaseTotal: number;
  hireTotal: number;
  estimatedTotal: number;
  items: { title: string; mode: "buy" | "hire"; quantity: number; duration: number; hireUnit: string | null; lineTotal: number }[];
  history: { status: string; at: string }[];
};

export type TrackState = { order?: TrackedOrder; error?: string; reference?: string; phone?: string };

const NOT_FOUND = "We couldn't find an order with that reference and phone number. Check both and try again, or contact us.";

/**
 * Look up an order for /order/track. The reference alone is not enough: the phone number used on the
 * order must match too. Only customer-facing fields are returned (no staff notes or contact details).
 */
export async function trackOrder(_previous: TrackState, formData: FormData): Promise<TrackState> {
  const reference = String(formData.get("reference") ?? "").trim().toUpperCase().slice(0, 40);
  const phone = String(formData.get("phone") ?? "").trim().slice(0, 40);
  const digits = phone.replace(/\D/g, "");
  if (!/^ORD-[A-Z0-9]+-[A-Z0-9]{4}$/.test(reference) || digits.length < 9) {
    return { reference, phone, error: "Enter the order reference (it starts with ORD-) and the phone number you used." };
  }

  try {
    const supabase = createAdminClient();
    const { data: order, error } = await supabase
      .from("orders")
      .select("id, reference, created_at, status, customer_update, customer_phone_digits, delivery_town, purchase_total, hire_total, estimated_total")
      .eq("reference", reference)
      .maybeSingle();
    if (error) throw error;

    // Match on the last nine digits so +254 712 345678 and 0712 345678 are the same number.
    if (!order || order.customer_phone_digits.slice(-9) !== digits.slice(-9)) return { reference, phone, error: NOT_FOUND };

    const [items, history] = await Promise.all([
      supabase.from("order_items").select("product_title, mode, quantity, duration, hire_unit, line_total").eq("order_id", order.id).order("position"),
      supabase.from("order_status_events").select("status, created_at").eq("order_id", order.id).order("created_at"),
    ]);
    if (items.error) throw items.error;
    if (history.error) throw history.error;

    return {
      reference,
      phone,
      order: {
        reference: order.reference,
        createdAt: order.created_at,
        status: order.status,
        customerUpdate: order.customer_update,
        deliveryTown: order.delivery_town,
        purchaseTotal: Number(order.purchase_total),
        hireTotal: Number(order.hire_total),
        estimatedTotal: Number(order.estimated_total),
        items: (items.data ?? []).map((item) => ({ title: item.product_title, mode: item.mode, quantity: item.quantity, duration: item.duration, hireUnit: item.hire_unit, lineTotal: Number(item.line_total) })),
        history: (history.data ?? []).map((event) => ({ status: event.status, at: event.created_at })),
      },
    };
  } catch (error) {
    console.error("Order lookup failed", error);
    return { reference, phone, error: "We couldn't check your order just now. Please try again shortly, or contact us." };
  }
}
