import Link from "next/link";
import { ArrowRight, CheckCircle2, ShoppingCart } from "lucide-react";
import { contactAnchor, whatsappUrl } from "@/components/contact/contactData";
import { siteConfig } from "@/config/site";
import { formatKsh } from "@/lib/orders/orderPricing";

const card = "mx-auto max-w-2xl rounded-[28px] border border-[#c3d0dd] bg-white p-6 text-center shadow-[0_30px_80px_rgba(15,47,74,0.14)] ring-4 ring-white/60 sm:p-10";

export function OrderLoading() {
  return (
    <div className="rounded-[28px] border border-[#c3d0dd] bg-white p-6 shadow-[0_30px_80px_rgba(15,47,74,0.14)] sm:p-8" aria-busy="true" aria-label="Loading your order">
      <div className="h-7 w-48 animate-pulse rounded-full bg-ocean-100" />
      {[0, 1].map((row) => (
        <div key={row} className="mt-6 flex gap-4">
          <div className="aspect-[3/2] w-28 animate-pulse rounded-xl bg-ocean-50" />
          <div className="flex-1 space-y-3">
            <div className="h-4 w-2/3 animate-pulse rounded-full bg-ocean-100" />
            <div className="h-8 w-1/2 animate-pulse rounded-full bg-ocean-50" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function OrderEmpty() {
  return (
    <div className={card}>
      <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-ocean-50 text-ocean-700 ring-1 ring-ocean-200">
        <ShoppingCart className="h-7 w-7" aria-hidden="true" />
      </span>
      <h2 className="mt-5 text-2xl font-semibold tracking-tight text-ocean-950 sm:text-3xl">
        Your order is <span className="font-display font-normal italic text-ocean-700">empty</span>
      </h2>
      <p className="mx-auto mt-3 max-w-md text-[15px] leading-7 text-ink-muted">
        Add equipment from the products page. Each item can be bought or hired, and your list is kept here on this device until you send it.
      </p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <Link href="/products" className="glass-blue-button inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold">
          Browse products
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
        <Link
          href={{ pathname: "/contact", query: { topic: "order" }, hash: contactAnchor }}
          className="inline-flex items-center rounded-full border border-[#c3d0dd] bg-white px-6 py-3 text-sm font-semibold text-ocean-800 hover:bg-ocean-50"
        >
          Describe what you need
        </Link>
      </div>
    </div>
  );
}

export function OrderSent({ reference, total, phone }: { reference: string; total: number; phone: string }) {
  const followUp = `${whatsappUrl}?text=${encodeURIComponent(`Hello Valida Medical, I sent order request ${reference} on the website.`)}`;

  return (
    <div className={card} role="status">
      <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 text-emerald-600 ring-1 ring-emerald-200">
        <CheckCircle2 className="h-8 w-8" aria-hidden="true" />
      </span>
      <h2 className="mt-5 text-2xl font-semibold tracking-tight text-ocean-950 sm:text-3xl">
        Order request <span className="font-display font-normal italic text-ocean-700">sent</span>
      </h2>
      <p className="mt-3 text-sm text-ink-muted">
        Reference <span className="font-semibold text-ocean-950">{reference}</span> · Estimated total <span className="font-semibold text-ocean-950">{formatKsh(total)}</span>
      </p>
      <p className="mx-auto mt-4 max-w-md text-[15px] leading-7 text-ink-muted">
        We will contact you on {phone} to confirm stock, delivery and the final price. {siteConfig.contact.responseTime}.
      </p>
      <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-ink-muted">
        We&apos;ve emailed you a confirmation. You can follow this order and our updates in{" "}
        <Link href="/account" className="font-semibold text-ocean-800 underline decoration-ocean-300 underline-offset-4 hover:text-ocean-950">
          your account
        </Link>
        .
      </p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <Link href="/account" className="glass-blue-button inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold">
          Go to your account
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
        <a href={followUp} target="_blank" rel="noopener noreferrer" className="inline-flex items-center rounded-full border border-[#c3d0dd] bg-white px-6 py-3 text-sm font-semibold text-ocean-800 hover:bg-ocean-50">
          Follow up on WhatsApp
        </a>
      </div>
    </div>
  );
}
