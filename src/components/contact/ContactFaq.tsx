import { Plus } from "lucide-react";
import { faqs } from "@/components/contact/contactData";

export function ContactFaq() {
  return (
    <div>
      <h2 id="faq-heading" className="text-3xl font-semibold tracking-tight text-ocean-950 sm:text-4xl">
        Before you get in <span className="font-display font-normal italic text-ocean-700">touch</span>
      </h2>

      <div className="mt-8 space-y-3">
        {faqs.map((faq) => (
          <details key={faq.question} className="group rounded-2xl border border-ocean-200 bg-white px-5 transition open:border-ocean-300 open:shadow-[0_14px_36px_rgba(45,127,216,0.1)] sm:px-6">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 text-sm font-semibold text-ocean-950 [&::-webkit-details-marker]:hidden">
              {faq.question}
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-ocean-50 text-ocean-700 ring-1 ring-ocean-200 transition group-open:rotate-45 group-open:bg-ocean-700 group-open:text-white group-open:ring-ocean-700 motion-reduce:transition-none" aria-hidden="true">
                <Plus className="h-4 w-4" />
              </span>
            </summary>
            <p className="-mt-1 pb-5 pr-12 text-sm leading-6 text-ink-muted">{faq.answer}</p>
          </details>
        ))}
      </div>
    </div>
  );
}
