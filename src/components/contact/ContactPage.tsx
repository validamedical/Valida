import { ContactDeskPanel } from "@/components/contact/ContactDeskPanel";
import { ContactEnquiryForm } from "@/components/contact/ContactEnquiryForm";
import { ContactFaq } from "@/components/contact/ContactFaq";
import { ContactFeedback } from "@/components/contact/ContactFeedback";
import { ContactHero } from "@/components/contact/ContactHero";
import { ContactNextSteps } from "@/components/contact/ContactNextSteps";
import { ContactVisit } from "@/components/contact/ContactVisit";
import { contactAnchor, type TopicId } from "@/components/contact/contactData";

export function ContactPage({ topic, prefill }: { topic?: TopicId; prefill?: Record<string, string> }) {
  return (
    <div className="bg-white text-ocean-950">
      <ContactHero />

      {/* The form card overlaps the hero so it reads as the focus of the page. */}
      <section id={contactAnchor} aria-label="Enquiry form" className="relative z-10 mx-auto -mt-28 max-w-7xl scroll-mt-28 px-4 sm:px-10 lg:-mt-32 lg:px-12">
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-8">
            {/* Keyed so a link to another topic or product restarts the form with it. */}
            <ContactEnquiryForm key={`${topic ?? "none"}:${JSON.stringify(prefill ?? {})}`} initialTopic={topic} initialValues={prefill} />
          </div>
          <div className="lg:sticky lg:top-6 lg:col-span-4 lg:self-start">
            <ContactDeskPanel />
          </div>
        </div>
      </section>

      <ContactNextSteps />
      <ContactVisit />

      <section aria-labelledby="faq-heading" className="mx-auto grid max-w-7xl gap-10 px-6 py-20 sm:px-10 lg:grid-cols-12 lg:items-start lg:gap-12 lg:px-12 lg:py-28">
        <div className="lg:col-span-8">
          <ContactFaq />
        </div>
        <div className="lg:col-span-4">
          <ContactFeedback />
        </div>
      </section>
    </div>
  );
}
