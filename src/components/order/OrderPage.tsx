import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { OrderWorkspace } from "@/components/order/OrderWorkspace";
import { getCustomer } from "@/lib/customers/customerSession";

export async function OrderPage() {
  const customer = await getCustomer();
  return (
    <div className="bg-white text-ocean-950">
      <section aria-labelledby="order-page-heading" className="relative isolate overflow-hidden bg-[#0f2f4a] text-white">
        <div className="absolute -left-32 -top-32 -z-10 h-96 w-96 rounded-full bg-[#2b7fd6]/25 blur-3xl" aria-hidden="true" />
        <div className="absolute -right-24 bottom-0 -z-10 h-80 w-80 rounded-full bg-[#b6d9ff]/10 blur-3xl" aria-hidden="true" />
        <div className="mx-auto max-w-7xl px-6 pb-36 pt-12 sm:px-10 sm:pt-14 lg:px-12 lg:pb-40 lg:pt-16">
          <Link href="/products" className="inline-flex items-center gap-1.5 text-sm font-medium text-white/70 transition-colors hover:text-white">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to products
          </Link>
          <h1 id="order-page-heading" className="mt-5 text-4xl font-semibold leading-[1.08] tracking-tight sm:text-5xl">
            Your <span className="font-display font-normal italic text-[#b6d9ff]">order.</span>
          </h1>
          <p className="mt-4 max-w-2xl text-[15px] leading-7 text-white/75 sm:text-base">
            Choose to buy or hire each item and check the estimated total. Then send it from your account. We confirm stock, delivery and the final price before you pay.
          </p>
          <p className="mt-3 text-sm text-white/70">
            {customer ? `Signed in as ${customer.email}. ` : "Already ordered? "}
            <Link href="/account" className="font-semibold text-white underline decoration-white/40 underline-offset-4 hover:decoration-white">
              {customer ? "See your orders" : "Sign in to follow your orders"}
            </Link>
          </p>
        </div>
      </section>

      {/* Remounts after signing in, so the details start from the account. */}
      <OrderWorkspace key={customer?.userId ?? "guest"} customer={customer ? { fullName: customer.fullName, phone: customer.phone, email: customer.email } : null} />
    </div>
  );
}
