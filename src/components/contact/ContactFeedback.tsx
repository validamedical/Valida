import Link from "next/link";
import { Mail, MessageSquareHeart } from "lucide-react";
import { contactAnchor } from "@/components/contact/contactData";
import { siteConfig } from "@/config/site";

const { contact } = siteConfig;
const feedbackMail = `mailto:${contact.email}?subject=${encodeURIComponent("Feedback or complaint")}`;

export function ContactFeedback() {
  return (
    <aside aria-labelledby="feedback-heading" className="relative isolate overflow-hidden rounded-[28px] bg-[#143b5b] p-7 text-white sm:p-9 lg:sticky lg:top-28">
      <div className="absolute -bottom-20 -left-20 -z-10 h-64 w-64 rounded-full bg-[#2d7fd8]/40 blur-3xl" aria-hidden="true" />
      <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-ocean-800" aria-hidden="true">
        <MessageSquareHeart className="h-6 w-6" />
      </span>
      <h2 id="feedback-heading" className="mt-6 text-2xl font-semibold leading-snug">
        Feedback or a <span className="font-display font-normal italic text-[#b6d9ff]">complaint?</span>
      </h2>
      <p className="mt-3 text-sm leading-6 text-white/75">
        Tell us what went well and what didn&apos;t. We value your feedback!
      </p>
      <div className="mt-8 grid gap-3">
        <Link href={{ pathname: "/contact", query: { topic: "feedback" }, hash: contactAnchor }} className="inline-flex items-center justify-center rounded-full bg-white px-6 py-3.5 text-sm font-semibold text-ocean-800 transition hover:bg-ocean-100">
          Use the enquiry form
        </Link>
        <a href={feedbackMail} className="inline-flex items-center justify-center gap-2 rounded-full border border-white/25 px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-white/10">
          <Mail className="h-4 w-4" aria-hidden="true" />
          Email us instead
        </a>
      </div>
    </aside>
  );
}
