"use client";

import Link from "next/link";
import { ArrowRight, Check, ShoppingCart } from "lucide-react";
import { useState } from "react";
import { Stepper } from "@/components/order/Stepper";
import { orderStore, useOrderLines } from "@/components/order/orderStore";
import { MAX_DURATION, MAX_QUANTITY, formatKsh, lineKey, periodLabel, priceOrder, productPricing, type OrderMode } from "@/lib/orders/orderPricing";
import type { Product } from "@/components/products/productsData";

/**
 * Buy-or-hire picker with quantity and hire period, a live line total and an
 * "Add to order" button. Keyed by product in the dialog so it resets per item.
 */
export function AddToOrder({ product, onViewOrder }: { product: Product; onViewOrder: () => void }) {
  const lines = useOrderLines() ?? [];
  const hire = productPricing(product).hire;
  const existing = lines.find((line) => line.productId === product.id);

  const [mode, setMode] = useState<OrderMode>(existing?.mode ?? "buy");
  const [quantity, setQuantity] = useState(existing?.quantity ?? 1);
  const [duration, setDuration] = useState(existing?.duration ?? 1);

  const line = { productId: product.id, mode, quantity, duration: mode === "hire" ? duration : 1 };
  const priced = priceOrder([line]).lines[0];
  const saved = lines.find((item) => lineKey(item) === lineKey(line));
  const unchanged = saved && saved.quantity === line.quantity && saved.duration === line.duration;
  const count = lines.reduce((sum, item) => sum + item.quantity, 0);

  const modes: { id: OrderMode; label: string }[] = [
    { id: "buy", label: "Buy" },
    ...(hire ? [{ id: "hire" as const, label: "Hire" }] : []),
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
        {modes.length > 1 ? (
          <div role="group" aria-label="Buy or hire" className="inline-flex rounded-full border border-[#c3d0dd] bg-ocean-50 p-0.5">
            {modes.map((item) => (
              <button
                key={item.id}
                type="button"
                aria-pressed={mode === item.id}
                onClick={() => {
                  setMode(item.id);
                  const other = lines.find((saved) => saved.productId === product.id && saved.mode === item.id);
                  if (other) {
                    setQuantity(other.quantity);
                    setDuration(other.duration);
                  }
                }}
                className={`rounded-full px-4 py-2 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ocean-600 ${
                  mode === item.id ? "bg-ocean-700 text-white shadow-sm" : "text-ocean-800 hover:bg-white"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        ) : null}
        <Stepper label="Quantity" value={quantity} max={MAX_QUANTITY} onChange={setQuantity} />
        {mode === "hire" && hire ? (
          <Stepper label={`Hire period in ${hire.unit}s`} value={duration} max={MAX_DURATION[hire.unit]} onChange={setDuration} suffix={duration === 1 ? hire.unit : `${hire.unit}s`} />
        ) : null}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-ink-muted">
          <span className="block text-lg font-semibold text-ocean-950">{formatKsh(priced.total)}</span>
          {mode === "hire" && hire
            ? `${quantity} × ${formatKsh(hire.amount)}/${hire.unit} for ${periodLabel(hire.unit, duration)}`
            : priced.bulkApplied
              ? `Bulk price, ${formatKsh(priced.unitPrice)} each`
              : quantity > 1
                ? `${quantity} × ${formatKsh(priced.unitPrice)}`
                : "Bulk price from 5 units"}
        </p>
        <button
          type="button"
          onClick={() => orderStore.set(line)}
          disabled={unchanged}
          className="glass-blue-button inline-flex items-center gap-2 rounded-full px-5 py-3 text-sm font-semibold disabled:cursor-default disabled:opacity-100"
        >
          {unchanged ? <Check className="h-4 w-4" aria-hidden="true" /> : <ShoppingCart className="h-4 w-4" aria-hidden="true" />}
          {unchanged ? "Added to order" : saved ? "Update order" : "Add to order"}
        </button>
      </div>

      {count > 0 ? (
        <Link href="/order" onClick={onViewOrder} className="group inline-flex items-center gap-1.5 text-sm font-semibold text-ocean-800 underline decoration-ocean-300 underline-offset-4 hover:text-ocean-950">
          View your order ({count} item{count === 1 ? "" : "s"})
          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none" aria-hidden="true" />
        </Link>
      ) : null}
    </div>
  );
}
