"use client";

import { startTransition, useActionState, useEffect } from "react";
import { Check, Search } from "lucide-react";
import { siteConfig } from "@/config/site";
import { formatKsh, periodLabel, type HireUnit } from "@/lib/orders/orderPricing";
import { ORDER_STATUSES, orderStatusLabel } from "@/lib/orders/orderStatus";
import { trackOrder, type TrackedOrder, type TrackState } from "@/lib/orders/trackOrder";
import { listenToTopic } from "@/lib/realtime/liveTopics";
import { orderTopic } from "@/lib/realtime/topics";

const field = "h-12 w-full rounded-xl border border-[#c3d0dd] bg-white px-4 text-[15px] text-ocean-950 outline-none transition focus:border-ocean-700 focus:ring-4 focus:ring-ocean-100";
const when = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "Africa/Nairobi" });

/** The usual path an order takes; hire-only steps are shown when the order includes hire. */
function progressSteps(order: TrackedOrder) {
  const hasHire = order.items.some((item) => item.mode === "hire");
  return ORDER_STATUSES.filter((status) => status.value !== "cancelled" && (hasHire || status.value !== "hire_active"));
}

/** One order's status, progress, items and total. `plain` drops the card frame (for use inside another card). */
export function OrderResult({ order, plain = false }: { order: TrackedOrder; plain?: boolean }) {
  const steps = progressSteps(order);
  const current = steps.findIndex((step) => step.value === order.status);
  const cancelled = order.status === "cancelled";
  const reachedAt = (status: string) => order.history.findLast((event) => event.status === status)?.at;

  return (
    <section
      aria-labelledby={plain ? undefined : "tracked-heading"}
      aria-label={plain ? `Order ${order.reference}` : undefined}
      className={plain ? "" : "mt-6 rounded-[28px] border border-[#c3d0dd] bg-white p-6 shadow-[0_14px_40px_rgba(15,47,74,0.08)] sm:p-8"}
      role={plain ? undefined : "status"}
    >
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#dbe4ee] pb-5">
        <div>
          <h2 id={plain ? undefined : "tracked-heading"} className="text-xl font-semibold tracking-tight text-ocean-950 sm:text-2xl">
            {orderStatusLabel(order.status)}
          </h2>
          <p className="mt-1 text-sm text-ink-muted">
            {order.reference} · sent {when.format(new Date(order.createdAt))} · delivery to {order.deliveryTown}
          </p>
        </div>
        <span className={`rounded-full px-3 py-1.5 text-xs font-semibold ring-1 ${cancelled ? "bg-red-50 text-red-700 ring-red-200" : "bg-ocean-50 text-ocean-800 ring-ocean-200"}`}>
          {cancelled ? "Cancelled" : `Step ${current + 1} of ${steps.length}`}
        </span>
      </div>

      {order.customerUpdate ? (
        <p className="mt-5 rounded-2xl border border-ocean-200 bg-ocean-50 px-5 py-4 text-sm leading-6 text-ocean-900">
          <span className="font-semibold">Update from our team:</span> {order.customerUpdate}
        </p>
      ) : null}

      {!cancelled ? (
        <ol className="mt-6 space-y-0">
          {steps.map((step, index) => {
            const done = index <= current;
            const at = reachedAt(step.value);
            return (
              <li key={step.value} className="relative flex gap-4 pb-6 last:pb-0">
                {index < steps.length - 1 ? <span className={`absolute left-[15px] top-8 h-[calc(100%-2rem)] w-0.5 ${index < current ? "bg-ocean-700" : "bg-[#dbe4ee]"}`} aria-hidden="true" /> : null}
                <span className={`relative flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${done ? "bg-ocean-700 text-white" : "border border-[#c3d0dd] bg-white text-ink-muted"}`} aria-hidden="true">
                  {done ? <Check className="h-4 w-4" strokeWidth={3} /> : index + 1}
                </span>
                <div className="pt-1">
                  <p className={`text-sm font-semibold ${done ? "text-ocean-950" : "text-ink-muted"}`}>
                    {step.label}
                    <span className="sr-only">{done ? " (done)" : " (not yet)"}</span>
                  </p>
                  <p className="mt-0.5 text-xs leading-5 text-ink-muted">{at && done ? when.format(new Date(at)) : step.hint}</p>
                </div>
              </li>
            );
          })}
        </ol>
      ) : null}

      <h3 className="mt-8 text-sm font-semibold text-ocean-950">Items</h3>
      <ul className="mt-3 divide-y divide-[#dbe4ee] rounded-2xl border border-[#dbe4ee]">
        {order.items.map((item, index) => (
          <li key={index} className="flex items-start justify-between gap-4 px-4 py-3 text-sm">
            <span>
              <span className="block font-medium text-ocean-950">{item.title}</span>
              <span className="block text-xs text-ink-muted">
                {item.mode === "hire" && item.hireUnit ? `Hire × ${item.quantity} for ${periodLabel(item.hireUnit as HireUnit, item.duration)}` : `Buy × ${item.quantity}`}
              </span>
            </span>
            <span className="shrink-0 font-semibold text-ocean-950">{formatKsh(item.lineTotal)}</span>
          </li>
        ))}
      </ul>
      <p className="mt-4 flex justify-between text-sm">
        <span className="text-ink-muted">Estimated total</span>
        <span className="font-semibold text-ocean-950">{formatKsh(order.estimatedTotal)}</span>
      </p>
      <p className="mt-5 text-xs leading-5 text-ink-muted">
        Questions about this order? Call {siteConfig.contact.phoneDisplay} or WhatsApp us with your reference.
      </p>
    </section>
  );
}

export function OrderTracker({ initialReference }: { initialReference: string }) {
  const [state, action, pending] = useActionState<TrackState, FormData>(trackOrder, { reference: initialReference });

  // While an order is on screen, look it up again whenever our team updates it.
  const liveReference = state.order?.reference;
  const livePhone = state.phone;
  useEffect(() => {
    if (!liveReference || !livePhone) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const stop = listenToTopic(orderTopic(liveReference), () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        const formData = new FormData();
        formData.set("reference", liveReference);
        formData.set("phone", livePhone);
        startTransition(() => action(formData));
      }, 300);
    });
    return () => {
      clearTimeout(timer);
      stop();
    };
  }, [liveReference, livePhone, action]);

  return (
    <>
      <form action={action} className="rounded-[28px] border border-[#c3d0dd] bg-white p-6 shadow-[0_30px_80px_rgba(15,47,74,0.14)] ring-4 ring-white/60 sm:p-8" aria-labelledby="track-form-heading">
        <h2 id="track-form-heading" className="text-lg font-semibold text-ocean-950">
          Find your <span className="font-display font-normal italic text-ocean-700">order</span>
        </h2>
        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="track-reference" className="text-sm font-medium text-ocean-950">
              Order reference
            </label>
            <input id="track-reference" name="reference" required defaultValue={state.reference} placeholder="ORD-…" autoComplete="off" spellCheck={false} className={`${field} mt-2 uppercase`} />
          </div>
          <div>
            <label htmlFor="track-phone" className="text-sm font-medium text-ocean-950">
              Phone number used on the order
            </label>
            <input id="track-phone" name="phone" type="tel" required defaultValue={state.phone} placeholder="+254..." autoComplete="tel" className={`${field} mt-2`} />
          </div>
        </div>
        {state.error ? (
          <p className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">
            {state.error}
          </p>
        ) : null}
        <button type="submit" disabled={pending} className="glass-blue-button mt-6 inline-flex items-center justify-center gap-2 rounded-full px-6 py-3.5 text-sm font-semibold disabled:cursor-wait disabled:opacity-70">
          <Search className="h-4 w-4" aria-hidden="true" />
          {pending ? "Checking…" : "Check order status"}
        </button>
      </form>

      {state.order ? <OrderResult order={state.order} /> : null}
    </>
  );
}
