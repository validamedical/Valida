"use client";

import Link from "next/link";
import { ShoppingCart } from "lucide-react";
import { useOrderCount } from "@/components/order/orderStore";

/** "Order" link with a cart icon and item count. `compact` is the icon-only version for small screens. */
export function OrderCartLink({ compact = false }: { compact?: boolean }) {
  const count = useOrderCount() ?? 0;
  const label = count > 0 ? `Your order, ${count} item${count === 1 ? "" : "s"}` : "Your order";

  const badge =
    count > 0 ? (
      <span className="absolute -right-1.5 -top-1.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-ocean-700 px-1 text-[10px] font-semibold leading-none text-white ring-2 ring-white" aria-hidden="true">
        {count > 99 ? "99+" : count}
      </span>
    ) : null;

  if (compact) {
    return (
      <Link href="/order" aria-label={label} className="relative inline-flex h-11 w-11 items-center justify-center rounded-full border border-ocean-200 bg-white text-ocean-800 shadow-[0_2px_8px_rgba(16,62,81,0.08)] transition-colors hover:bg-ocean-50">
        <ShoppingCart className="h-5 w-5" aria-hidden="true" />
        {badge}
      </Link>
    );
  }

  return (
    <Link href="/order" aria-label={label} className="inline-flex items-center gap-2 transition-colors hover:text-ocean-950">
      <span className="relative inline-flex">
        <ShoppingCart className="h-[18px] w-[18px]" aria-hidden="true" />
        {badge}
      </span>
      Order
    </Link>
  );
}
