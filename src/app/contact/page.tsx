import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ContactPage } from "@/components/contact/ContactPage";
import { hireEquipment, isTopicId } from "@/components/contact/contactData";

export const metadata: Metadata = {
  title: "Contact",
  description: "Book an appointment, refer a patient, order or hire equipment, or arrange staff training with Valida Medical in Parklands, Nairobi. Open 24/7.",
};

export default async function ContactRoute({ searchParams }: { searchParams: Promise<{ [key: string]: string | string[] | undefined }> }) {
  const { topic, product, equipment } = await searchParams;
  if (topic === "referral") redirect("/refer-patient");

  // Product pages link here with the item filled in: a free-text product for orders,
  // or one of the form's own hire options (anything else is ignored).
  const prefill: Record<string, string> = {};
  if (topic === "order" && typeof product === "string" && product.trim()) prefill.product = product.trim().slice(0, 120);
  if (topic === "hire" && typeof equipment === "string" && hireEquipment.includes(equipment)) prefill.equipment = equipment;

  return <ContactPage topic={isTopicId(topic) ? topic : undefined} prefill={prefill} />;
}
