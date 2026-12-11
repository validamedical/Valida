import type { Metadata } from "next";
import { ServicesPage } from "@/components/services/ServicesPage";

export const metadata: Metadata = {
  title: "Services",
  description: "Cardiopulmonary physiotherapy, clinical assessment, equipment support and professional training from Valida Medical.",
};

export default function ServicesRoute() {
  return <ServicesPage />;
}
