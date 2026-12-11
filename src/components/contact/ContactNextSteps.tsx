import { CalendarCheck, Inbox, UserRoundCheck } from "lucide-react";
import { siteConfig } from "@/config/site";

const steps = [
  { title: "We receive your enquiry", text: "It is routed to the team that handles your type of request.", icon: Inbox },
  { title: "The right person replies", text: `${siteConfig.contact.responseTime}, by phone, WhatsApp or email, as you prefer.`, icon: UserRoundCheck },
  { title: "We agree the next step", text: "An appointment time, a quote, a training date or how to share documents securely.", icon: CalendarCheck },
];

export function ContactNextSteps() {
  return (
    <section aria-labelledby="next-steps-heading" className="mx-auto max-w-7xl px-6 py-20 sm:px-10 lg:px-12 lg:py-28">
      <div className="mx-auto max-w-2xl text-center">
        <h2 id="next-steps-heading" className="text-3xl font-semibold tracking-tight text-ocean-950 sm:text-4xl">
          What happens <span className="font-display font-normal italic text-ocean-700">next</span>
        </h2>
      </div>

      <ol className="relative mt-14 grid gap-10 md:grid-cols-3 md:gap-8">
        {/* Connecting line behind the step markers. */}
        <span className="absolute left-[16.66%] right-[16.66%] top-7 hidden h-px bg-gradient-to-r from-ocean-200 via-ocean-500 to-ocean-200 md:block" aria-hidden="true" />
        {steps.map(({ title, text, icon: Icon }, index) => (
          <li key={title} className="relative flex flex-col items-center text-center">
            <span className="relative flex h-14 w-14 items-center justify-center rounded-full bg-white text-ocean-700 shadow-[0_10px_30px_rgba(45,127,216,0.18)] ring-1 ring-ocean-200" aria-hidden="true">
              <Icon className="h-6 w-6" />
              <span className="absolute -right-1 -top-1 flex h-6 w-6 items-center justify-center rounded-full bg-ocean-700 text-xs font-semibold text-white ring-4 ring-white">
                {index + 1}
              </span>
            </span>
            <h3 className="mt-6 text-base font-semibold text-ocean-950">{title}</h3>
            <p className="mt-2 max-w-xs text-sm leading-6 text-ink-muted">{text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
