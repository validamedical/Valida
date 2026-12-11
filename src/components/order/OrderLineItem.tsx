"use client";

import Image from "next/image";
import { Trash2 } from "lucide-react";
import { Stepper } from "@/components/order/Stepper";
import { orderStore } from "@/components/order/orderStore";
import { MAX_DURATION, MAX_QUANTITY, canHire, formatKsh, type OrderMode, type PricedLine } from "@/lib/orders/orderPricing";

const modes: { id: OrderMode; label: string }[] = [
  { id: "buy", label: "Buy" },
  { id: "hire", label: "Hire" },
];

/** One basket row: buy or hire, quantity, hire period, line total and remove. */
export function OrderLineItem({ line }: { line: PricedLine }) {
  const { product } = line;
  const hireable = canHire(product);

  const detail =
    line.mode === "hire" && line.hireUnit
      ? `${formatKsh(line.unitPrice)}/${line.hireUnit} each`
      : line.bulkApplied
        ? `Bulk price, ${formatKsh(line.unitPrice)} each`
        : `${formatKsh(line.unitPrice)} each`;

  const controls = (
    <>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        {hireable ? (
          <div role="group" aria-label={`Buy or hire ${product.title}`} className="inline-flex rounded-full border border-[#c3d0dd] bg-ocean-50 p-0.5">
            {modes.map((mode) => (
              <button
                key={mode.id}
                type="button"
                aria-pressed={line.mode === mode.id}
                onClick={() => orderStore.setMode(line.key, mode.id)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ocean-600 ${
                  line.mode === mode.id ? "bg-ocean-700 text-white shadow-sm" : "text-ocean-800 hover:bg-white"
                }`}
              >
                {mode.label}
              </button>
            ))}
          </div>
        ) : (
          <span className="rounded-full bg-ocean-50 px-3 py-1.5 text-xs font-medium text-ink-muted">Purchase only</span>
        )}
        <Stepper label={`Quantity of ${product.title}`} value={line.quantity} max={MAX_QUANTITY} onChange={(quantity) => orderStore.update(line.key, { quantity })} />
        {line.mode === "hire" && line.hireUnit ? (
          <Stepper
            label={`Hire period for ${product.title}, in ${line.hireUnit}s`}
            value={line.duration}
            max={MAX_DURATION[line.hireUnit]}
            onChange={(duration) => orderStore.update(line.key, { duration })}
            suffix={line.duration === 1 ? line.hireUnit : `${line.hireUnit}s`}
          />
        ) : null}
      </div>

      <div className="mt-3 flex items-baseline justify-between gap-3">
        <p className="text-xs text-ink-muted">{detail}</p>
        <p className="whitespace-nowrap text-base font-semibold tabular-nums text-ocean-950">{formatKsh(line.total)}</p>
      </div>
    </>
  );

  return (
    // A grid so that on phones the controls drop below the photo and use the full width.
    <li className="grid grid-cols-[80px_minmax(0,1fr)] gap-x-3 py-5 first:pt-0 last:pb-0 sm:grid-cols-[128px_minmax(0,1fr)] sm:gap-x-5">
      <div className="relative aspect-[3/2] w-full self-start overflow-hidden rounded-xl bg-ocean-50 ring-1 ring-[#dbe4ee] sm:row-span-2">
        <Image src={product.image} alt="" fill sizes="128px" className="object-cover" />
      </div>

      <div className="flex min-w-0 items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium text-ocean-700">{product.categoryLabel}</p>
          <h3 className="mt-0.5 text-[15px] font-semibold leading-5 text-ocean-950 sm:text-base">{product.title}</h3>
        </div>
        <button
          type="button"
          onClick={() => orderStore.remove(line.key)}
          aria-label={`Remove ${product.title} (${line.mode}) from your order`}
          className="-mr-1.5 -mt-1 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-ink-muted transition-colors hover:bg-red-50 hover:text-red-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ocean-600"
        >
          <Trash2 className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      <div className="col-span-2 sm:col-span-1 sm:col-start-2">{controls}</div>
    </li>
  );
}
