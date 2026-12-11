import type { Metadata } from "next";
import { ReferralPage } from "@/components/referrals/ReferralPage";

export const metadata: Metadata = {
  title: "Refer a patient",
  description: "Refer a patient to Valida Medical for cardiopulmonary physiotherapy, clinical assessment, equipment support or home-care setup.",
};

export default function ReferPatientRoute() {
  return <ReferralPage />;
}
