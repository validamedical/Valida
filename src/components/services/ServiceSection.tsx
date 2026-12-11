import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { contactAnchor } from "@/components/contact/contactData";
import { ServiceModal } from "@/components/services/ServiceModal";
import { SubserviceGallery } from "@/components/services/SubserviceModal";
import { serviceEnquiryTopic, type ServiceGroup } from "@/components/services/servicesData";

export function ServiceSection({ service, index }: { service: ServiceGroup; index: number }) {
  const flipped = index % 2 === 1;
  const topic = serviceEnquiryTopic[service.id] ?? "general";

  return (
    <section id={service.id} aria-labelledby={`${service.id}-heading`} className={`scroll-mt-20 ${flipped ? "bg-ocean-50" : "bg-white"}`}>
      <div className="mx-auto grid max-w-7xl items-center gap-10 px-6 py-20 sm:px-10 lg:grid-cols-12 lg:gap-14 lg:px-12 lg:py-28">
        <div className={`relative lg:col-span-6 ${flipped ? "lg:order-2" : ""}`}>
          {/* Offset frame behind the photo adds depth. */}
          <div className={`absolute inset-0 rounded-[28px] bg-ocean-200/60 ${flipped ? "-translate-x-4 translate-y-4" : "translate-x-4 translate-y-4"}`} aria-hidden="true" />
          <div className="relative aspect-[4/3] overflow-hidden rounded-[28px] shadow-[0_30px_70px_rgba(15,47,74,0.18)]">
            <Image src={service.image} alt={service.imageAlt} fill sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover" />
          </div>
          <span
            className={`absolute -top-8 font-display text-[5.5rem] italic leading-none text-ocean-700 drop-shadow-[0_6px_18px_rgba(255,255,255,0.9)] sm:-top-10 sm:text-[7rem] ${flipped ? "-right-1 lg:-right-4" : "-left-1 lg:-left-4"}`}
            aria-hidden="true"
          >
            {service.number}
          </span>
        </div>

        <div className={`lg:col-span-6 ${flipped ? "lg:order-1" : ""}`}>
          <h2 id={`${service.id}-heading`} className="text-3xl font-semibold tracking-tight text-ocean-950 sm:text-4xl">
            {service.title}
          </h2>
          <p className="mt-5 text-[15px] leading-7 text-ink-muted">{service.description}</p>

          <SubserviceGallery serviceTitle={service.title} subservices={service.subservices} topic={topic} />

          <div className="mt-9 flex flex-wrap items-center gap-3">
            <Link
              href={{ pathname: "/contact", query: { topic }, hash: contactAnchor }}
              className="glass-blue-button group inline-flex items-center justify-center gap-2 rounded-full px-6 py-3.5 text-sm font-semibold"
            >
              Ask about this service
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none" aria-hidden="true" />
            </Link>
            <ServiceModal title={service.title} summary={service.modalSummary} points={service.modalPoints} />
          </div>
        </div>
      </div>
    </section>
  );
}
