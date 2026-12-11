import { ClipboardList, HeartPulse, MessageSquareText, RefreshCcw } from "lucide-react";

const stages = [
  { title: "Referral or enquiry", text: "You, a caregiver or a clinician tells us what is needed.", icon: MessageSquareText },
  { title: "Assessment", text: "We look at breathing, activity, sleep or equipment needs.", icon: ClipboardList },
  { title: "Therapy or equipment plan", text: "Sessions, setup or training are agreed around your goals.", icon: HeartPulse },
  { title: "Review and follow-up", text: "Progress is checked and the plan adjusted when needed.", icon: RefreshCcw },
];

export function ServicesJourney() {
  return (
    <section aria-labelledby="journey-heading" className="mx-auto max-w-7xl px-6 py-20 sm:px-10 lg:px-12 lg:py-24">
      <div className="grid gap-10 lg:grid-cols-12 lg:items-end">
        <h2 id="journey-heading" className="text-3xl font-semibold tracking-tight text-ocean-950 sm:text-4xl lg:col-span-6">
          How the services <span className="font-display font-normal italic text-ocean-700">fit together</span>
        </h2>
        <p className="text-sm leading-6 text-ink-muted lg:col-span-5 lg:col-start-8">
          Most people use more than one service. Each one connects to the next, so care moves forward without starting again.
        </p>
      </div>

      <ol className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-0">
        {stages.map(({ title, text, icon: Icon }, index) => (
          <li
            key={title}
            className="relative rounded-[22px] border border-ocean-200 bg-white p-6 lg:rounded-none lg:border-y lg:border-l lg:border-r-0 lg:first:rounded-l-[22px] lg:last:rounded-r-[22px] lg:last:border-r"
          >
            <div className="flex items-center justify-between">
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-ocean-50 text-ocean-700 ring-1 ring-ocean-200" aria-hidden="true">
                <Icon className="h-5 w-5" />
              </span>
              <span className="font-display text-3xl italic text-ocean-200" aria-hidden="true">
                {index + 1}
              </span>
            </div>
            <h3 className="mt-6 text-base font-semibold text-ocean-950">{title}</h3>
            <p className="mt-2 text-sm leading-6 text-ink-muted">{text}</p>
            {index < stages.length - 1 ? (
              <span className="absolute -right-3 top-1/2 z-10 hidden h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full bg-ocean-700 text-white lg:flex" aria-hidden="true">
                <svg viewBox="0 0 16 16" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M6 3l5 5-5 5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </span>
            ) : null}
          </li>
        ))}
      </ol>
    </section>
  );
}
