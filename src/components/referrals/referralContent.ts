import { siteConfig } from "@/config/site";

export const referralFormAnchor = "referral-form";

export const referralNextSteps = [
  { title: "We review the referral", text: `${siteConfig.contact.responseTime}. If it is urgent, please call us as well so we can act sooner.` },
  { title: "We call you", text: "We agree the right service, timing and place, and explain how to share any clinical documents securely." },
  { title: "We arrange the support", text: "We book the visit, assessment or equipment setup and agree how we will keep you updated." },
];

export const otherRoutes = [
  { label: "Booking for yourself?", action: "Book an appointment", href: "/contact?topic=appointment#enquiry" },
  { label: "Only need equipment?", action: "Order or hire", href: "/contact?topic=order#enquiry" },
  { label: "Training your team?", action: "Ask about training", href: "/contact?topic=training#enquiry" },
];
