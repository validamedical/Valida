import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { OrderTracker } from "@/components/order/OrderTracker";

export function OrderTrackPage({ initialReference }: { initialReference: string }) {
  return (
    <div className="bg-white text-ocean-950">
      <section aria-labelledby="track-heading" className="relative isolate overflow-hidden bg-[#0f2f4a] text-white">
        <div className="absolute -left-32 -top-32 -z-10 h-96 w-96 rounded-full bg-[#2b7fd6]/25 blur-3xl" aria-hidden="true" />
        <div className="absolute -right-24 bottom-0 -z-10 h-80 w-80 rounded-full bg-[#b6d9ff]/10 blur-3xl" aria-hidden="true" />
        <div className="mx-auto max-w-7xl px-6 pb-36 pt-12 sm:px-10 sm:pt-14 lg:px-12 lg:pb-40 lg:pt-16">
          <Link href="/order" className="inline-flex items-center gap-1.5 text-sm font-medium text-white/70 transition-colors hover:text-white">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to your order
          </Link>
          <h1 id="track-heading" className="mt-5 text-4xl font-semibold leading-[1.08] tracking-tight sm:text-5xl">
            Track your <span className="font-display font-normal italic text-[#b6d9ff]">order.</span>
          </h1>
          <p className="mt-4 max-w-2xl text-[15px] leading-7 text-white/75 sm:text-base">
            Enter the reference you received when you sent your order, and the phone number you used. You will see its status and what happens next.
          </p>
          <p className="mt-3 text-sm text-white/70">
            Have an account?{" "}
            <Link href="/account" className="font-semibold text-white underline decoration-white/40 underline-offset-4 hover:decoration-white">
              All your orders are in your account
            </Link>
            .
          </p>
        </div>
      </section>

      <div className="relative mx-auto -mt-24 max-w-3xl px-4 pb-20 sm:px-10 lg:-mt-28">
        <OrderTracker initialReference={initialReference} />
      </div>
    </div>
  );
}
