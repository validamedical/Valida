import Link from "next/link";
import { ArrowRight, Check, MessageCircle, Phone } from "lucide-react";
import { contactAnchor, whatsappUrl } from "@/components/contact/contactData";
import { ProductsCatalogue } from "@/components/products/ProductsCatalogue";
import { ProductsHero } from "@/components/products/ProductsHero";
import { siteConfig } from "@/config/site";
import type { ProductGuide } from "@/lib/publications/publicationData";

const checklist = ["The device or type of equipment", "Quantity and delivery town", "Buying, or hire and for how long", "Setup, servicing and collection needs"];

export function ProductsPage({ productId, guides }: { productId?: string; guides: Promise<Record<string, ProductGuide>> }) {
  const { contact } = siteConfig;

  return (
    <div className="bg-white text-ocean-950">
      <ProductsHero />
      <ProductsCatalogue key={productId ?? "all"} initialProductId={productId} guides={guides} />

      <section aria-labelledby="order-heading" className="mx-auto max-w-7xl px-4 py-16 sm:px-10 lg:px-12 lg:py-24">
        <div className="relative isolate grid gap-8 overflow-hidden rounded-[28px] bg-[#0f2f4a] p-6 text-white sm:p-10 lg:grid-cols-12 lg:items-center lg:gap-12 lg:p-12">
          <div className="absolute -right-24 -top-24 -z-10 h-72 w-72 rounded-full bg-[#2b7fd6]/30 blur-3xl" aria-hidden="true" />

          <div className="lg:col-span-7">
            <h2 id="order-heading" className="text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">
              Not sure which one <span className="font-display font-normal italic text-[#b6d9ff]">you need?</span>
            </h2>
            <p className="mt-4 max-w-xl text-[15px] leading-7 text-white/75">
              Send us what you know and we will confirm the right model, availability and final price. These details help us quote faster:
            </p>
            <ul className="mt-6 grid gap-3 text-sm sm:grid-cols-2">
              {checklist.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#b6d9ff]" aria-hidden="true" />
                  <span className="text-white/85">{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex flex-col gap-3 lg:col-span-5">
            <Link
              href={{ pathname: "/contact", query: { topic: "order" }, hash: contactAnchor }}
              className="glass-blue-button inline-flex items-center justify-center gap-2 rounded-full px-6 py-3.5 text-sm font-semibold"
            >
              Start an equipment enquiry
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <div className="grid grid-cols-2 gap-3">
              <a href={`tel:${contact.phone}`} className="inline-flex items-center justify-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-3 text-sm font-semibold transition hover:bg-white/20">
                <Phone className="h-4 w-4" aria-hidden="true" />
                Call us
              </a>
              <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center justify-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-3 text-sm font-semibold transition hover:bg-white/20">
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                WhatsApp
              </a>
            </div>
            <p className="text-center text-xs text-white/60">
              {contact.hours}. {contact.responseTime}.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
