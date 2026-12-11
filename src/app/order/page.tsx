import type { Metadata } from "next";
import { OrderPage } from "@/components/order/OrderPage";

export const metadata: Metadata = {
  title: "Your order",
  description: "Review the equipment you want to buy or hire, see the estimated total and send the order to Valida Medical by WhatsApp, email or online.",
  robots: { index: false },
};

export default function OrderRoute() {
  return <OrderPage />;
}
