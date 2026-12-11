import type { Metadata } from "next";
import { OrderTrackPage } from "@/components/order/OrderTrackPage";

export const metadata: Metadata = {
  title: "Track your order",
  description: "Check the status of an equipment order you sent to Valida Medical, using your order reference and phone number.",
  robots: { index: false },
};

export default async function OrderTrackRoute({ searchParams }: { searchParams: Promise<{ ref?: string | string[] }> }) {
  const { ref } = await searchParams;
  const reference = typeof ref === "string" ? ref.trim().toUpperCase().slice(0, 40) : "";
  return <OrderTrackPage initialReference={reference} />;
}
