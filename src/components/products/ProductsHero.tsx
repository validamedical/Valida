import Link from "next/link";
import { ArrowDownRight, ArrowRight, Building2, CalendarClock, ShoppingBag } from "lucide-react";
import { contactAnchor } from "@/components/contact/contactData";

const routes = [
  { title: "Buy", text: "Single devices and accessories, matched to the prescription and the person using them.", icon: ShoppingBag },
  { title: "Hire or lease", text: "For a set period, with the start date, setup and collection agreed up front.", icon: CalendarClock },
  { title: "Facility quotes", text: "Itemised pricing for five or more units, delivered to your town.", icon: Building2 },
];

export function ProductsHero() {
  return (
    <section aria-labelledby="products-heading" className="relative isolate overflow-hidden bg-[#0f2f4a] text-white">
      <div className="absolute -left-32 -top-32 -z-10 h-96 w-96 rounded-full bg-[#2b7fd6]/25 blur-3xl" aria-hidden="true" />
      <div className="absolute -right-24 bottom-0 -z-10 h-80 w-80 rounded-full bg-[#b6d9ff]/10 blur-3xl" aria-hidden="true" />

      <div className="mx-auto grid max-w-7xl items-center gap-10 px-6 pb-32 pt-14 sm:px-10 sm:pt-16 lg:grid-cols-12 lg:gap-16 lg:px-12 lg:pb-40 lg:pt-20">
        <div className="lg:col-span-7">
          <h1 id="products-heading" className="max-w-3xl text-4xl font-semibold leading-[1.08] tracking-tight sm:text-5xl lg:text-[3.6rem]">
            The right equipment for the next <span className="font-display font-normal italic text-[#b6d9ff]">step.</span>
          </h1>
          <p className="mt-5 max-w-2xl text-[15px] leading-7 text-white/75 sm:text-base">
            Respiratory devices, oxygen support and home-care equipment to buy, hire or quote for a facility. We confirm the right setup before anything is delivered.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link href="#catalogue" className="glass-blue-button inline-flex items-center gap-2 rounded-full px-6 py-3.5 text-sm font-semibold">
              Browse the range
              <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              href={{ pathname: "/contact", query: { topic: "hire" }, hash: contactAnchor }}
              className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-white/20"
            >
              Ask about hire
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
          <p className="mt-5 text-sm text-white/60">
            Need clinical guidance first?{" "}
            <Link href="/services" className="font-semibold text-white underline decoration-[#b6d9ff]/60 underline-offset-4 transition hover:text-[#b6d9ff]">
              Explore our services
            </Link>
          </p>
        </div>

        {/* On phones the three routes shrink to labels so the catalogue is reached sooner. */}
        <ul className="grid grid-cols-3 gap-2 sm:gap-3 lg:col-span-5 lg:grid-cols-1">
          {routes.map((route) => (
            <li key={route.title} className="flex flex-col gap-2.5 rounded-2xl border border-white/12 bg-white/[0.06] p-3 backdrop-blur-sm sm:gap-3.5 sm:p-4 lg:flex-row lg:p-5">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#b6d9ff]/15 text-[#b6d9ff]">
                <route.icon className="h-[18px] w-[18px]" aria-hidden="true" />
              </span>
              <span>
                <span className="block text-[13px] font-semibold leading-5 sm:text-[15px]">{route.title}</span>
                <span className="mt-1 hidden text-sm leading-6 text-white/65 sm:block">{route.text}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
