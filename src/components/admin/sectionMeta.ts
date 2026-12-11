import { ClipboardList, Mail, MessageSquareQuote, UserRoundCheck, type LucideIcon } from "lucide-react";
import type { AdminSection } from "@/lib/admin/sections";

/** How each admin section is described and drawn, on the dashboard and on its own page. */
export const SECTION_META: Record<AdminSection, { description: string; metric: string; icon: LucideIcon; tone: string }> = {
  orders: {
    description: "Review equipment requests and move each order to its next step. Customers are emailed status changes.",
    metric: "open orders",
    icon: ClipboardList,
    tone: "bg-[#eaf4ff] text-ocean-700",
  },
  enquiries: {
    description: "Questions from the contact form: appointments, hire, training, feedback and general requests.",
    metric: "open enquiries",
    icon: Mail,
    tone: "bg-[#eaf8f8] text-[#187b86]",
  },
  referrals: {
    description: "Patient referrals from clinicians and families, from first contact through handover.",
    metric: "open referrals",
    icon: UserRoundCheck,
    tone: "bg-[#eef0ff] text-[#5965bc]",
  },
  reviews: {
    description: "Patient feedback from the website. Approved reviews appear on the homepage.",
    metric: "waiting for approval",
    icon: MessageSquareQuote,
    tone: "bg-[#fff4e9] text-[#b96b1e]",
  },
};
