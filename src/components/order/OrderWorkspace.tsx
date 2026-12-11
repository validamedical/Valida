"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, Loader2, MessageCircle, Plus, Send, UserRound } from "lucide-react";
import { useState, type FormEvent, type ReactNode } from "react";
import { CustomerAuth } from "@/components/account/CustomerAuth";
import { FieldError, FieldLabel, controlClass } from "@/components/contact/ContactFormField";
import { whatsappUrl } from "@/components/contact/contactData";
import { OrderLineItem } from "@/components/order/OrderLineItem";
import { OrderEmpty, OrderLoading, OrderSent } from "@/components/order/OrderStates";
import { orderStore, useOrderLines } from "@/components/order/orderStore";
import { CONTACT_LIMITS, formatKsh, priceOrder, validateOrderContact, type OrderContact } from "@/lib/orders/orderPricing";

type Errors = Partial<Record<keyof OrderContact, string>>;
export type OrderCustomer = { fullName: string; phone: string; email: string };

const fields: { name: keyof OrderContact; label: string; type: string; required?: boolean; placeholder: string; autoComplete: string }[] = [
  { name: "name", label: "Your name", type: "text", required: true, placeholder: "Full name", autoComplete: "name" },
  { name: "phone", label: "Phone number", type: "tel", required: true, placeholder: "+254...", autoComplete: "tel" },
  { name: "town", label: "Delivery town or area", type: "text", required: true, placeholder: "Town, estate or county", autoComplete: "address-level2" },
];

/** The order list plus checkout. Sending an order online needs a customer account; the list itself doesn't. */
export function OrderWorkspace({ customer }: { customer: OrderCustomer | null }) {
  const router = useRouter();
  const lines = useOrderLines();
  const [contact, setContact] = useState<OrderContact>({ name: customer?.fullName ?? "", phone: customer?.phone ?? "", email: customer?.email ?? "", town: "", notes: "" });
  const [errors, setErrors] = useState<Errors>({});
  const [website, setWebsite] = useState("");
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState("");
  const [sent, setSent] = useState<{ reference: string; total: number; phone: string } | null>(null);

  const wrap = (content: ReactNode) => (
    <section aria-label="Order" className="relative z-10 mx-auto -mt-24 max-w-7xl px-4 pb-20 sm:px-10 lg:-mt-28 lg:px-12 lg:pb-28">
      {content}
    </section>
  );

  if (sent) return wrap(<OrderSent {...sent} />);
  if (lines === null) return wrap(<OrderLoading />);
  if (lines.length === 0) return wrap(<OrderEmpty />);

  const order = priceOrder(lines);
  const questionHref = `${whatsappUrl}?text=${encodeURIComponent("Hello Valida Medical, I have a question before I order.")}`;

  const update = (name: keyof OrderContact, value: string) => {
    setContact((current) => ({ ...current, [name]: value }));
    setErrors((current) => {
      if (!current[name]) return current;
      const next = { ...current };
      delete next[name];
      return next;
    });
  };

  /** Validate the details; on failure, focus the first field that needs attention. */
  const checkDetails = () => {
    const found = validateOrderContact(contact);
    setErrors(found);
    const first = Object.keys(found)[0];
    if (first) document.getElementById(`order-${first}`)?.focus();
    return !first;
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!customer) return document.getElementById("order-account")?.scrollIntoView({ behavior: "smooth", block: "start" });
    if (sending || !checkDetails()) return;
    setSending(true);
    setSendError("");
    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lines, contact, website }),
      });
      const result = await response.json().catch(() => ({}));
      if (response.status === 401) {
        setSendError("Your sign-in has ended. Sign in again to send this order; your list is still saved here.");
        router.refresh();
        return;
      }
      if (!response.ok || typeof result.reference !== "string") {
        if (result.errors) setErrors(result.errors);
        throw new Error(result.error);
      }
      setSent({ reference: result.reference, total: typeof result.total === "number" ? result.total : order.total, phone: contact.phone });
      orderStore.clear();
    } catch {
      setSendError("We couldn't send your order just now. Try again in a moment; your list is still saved here. If it keeps happening, call or WhatsApp us.");
    } finally {
      setSending(false);
    }
  };

  return wrap(
    <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
      <div className="space-y-6 lg:col-span-7 xl:col-span-8">
        <div className="rounded-[28px] border border-[#c3d0dd] bg-white p-5 shadow-[0_30px_80px_rgba(15,47,74,0.14)] ring-4 ring-white/60 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#dbe4ee] pb-5">
            <h2 className="text-xl font-semibold tracking-tight text-ocean-950 sm:text-2xl">
              Items <span className="font-display font-normal italic text-ocean-700">({order.itemCount})</span>
            </h2>
            <div className="flex items-center gap-4 text-sm font-semibold">
              <Link href="/products" className="inline-flex items-center gap-1.5 text-ocean-800 hover:text-ocean-950">
                <Plus className="h-4 w-4" aria-hidden="true" />
                Add more
              </Link>
              <button type="button" onClick={() => orderStore.clear()} className="text-ink-muted underline decoration-ocean-200 underline-offset-4 hover:text-red-600">
                Clear all
              </button>
            </div>
          </div>
          <ul className="mt-5 divide-y divide-[#dbe4ee]">
            {order.lines.map((line) => (
              <OrderLineItem key={line.key} line={line} />
            ))}
          </ul>
        </div>

        {customer ? (
          <form id="order-form" noValidate onSubmit={submit} aria-labelledby="order-details-heading" className="rounded-[28px] border border-[#c3d0dd] bg-white p-5 shadow-[0_14px_40px_rgba(15,47,74,0.08)] sm:p-8">
            <h2 id="order-details-heading" className="text-xl font-semibold tracking-tight text-ocean-950 sm:text-2xl">
              Your <span className="font-display font-normal italic text-ocean-700">details</span>
            </h2>
            <p className="mt-1.5 text-sm leading-6 text-ink-muted">So we can confirm stock, delivery and the final price with you. Filled in from your account; change them for this order if needed.</p>

            <div className="mt-6 grid gap-x-5 gap-y-5 sm:grid-cols-2">
              {fields.map((field) => (
                <div key={field.name}>
                  <FieldLabel htmlFor={`order-${field.name}`} label={field.label} required={field.required} />
                  <input
                    id={`order-${field.name}`}
                    name={field.name}
                    type={field.type}
                    value={contact[field.name]}
                    onChange={(event) => update(field.name, event.target.value)}
                    placeholder={field.placeholder}
                    autoComplete={field.autoComplete}
                    maxLength={CONTACT_LIMITS.short}
                    aria-invalid={errors[field.name] ? true : undefined}
                    aria-describedby={errors[field.name] ? `order-${field.name}-error` : undefined}
                    className={`${controlClass} h-12 ${errors[field.name] ? "border-red-400" : "border-[#c3d0dd]"}`}
                  />
                  <FieldError id={`order-${field.name}-error`} error={errors[field.name]} />
                </div>
              ))}
              <div className="sm:col-span-2">
                <p className="flex flex-wrap items-center gap-x-2 gap-y-1 rounded-xl bg-ocean-50/70 px-4 py-3 text-sm text-ocean-900">
                  <UserRound className="h-4 w-4 shrink-0 text-ocean-700" aria-hidden="true" />
                  Confirmations and updates go to <span className="font-semibold">{customer?.email}</span>, and the order appears in{" "}
                  <Link href="/account" className="font-semibold underline decoration-ocean-300 underline-offset-4 hover:text-ocean-950">your account</Link>.
                </p>
              </div>
              <div className="sm:col-span-2">
                <FieldLabel htmlFor="order-notes" label="Anything we should know?" />
                <textarea
                  id="order-notes"
                  name="notes"
                  rows={3}
                  value={contact.notes}
                  onChange={(event) => update("notes", event.target.value)}
                  maxLength={CONTACT_LIMITS.notes}
                  placeholder="For example, preferred delivery date, setup needed or a prescription to follow"
                  className={`${controlClass} resize-y border-[#c3d0dd] py-3 leading-6`}
                />
              </div>
            </div>

            {/* Honeypot for bots; hidden from people and assistive technology. */}
            <div className="hidden" aria-hidden="true">
              <label htmlFor="order-website">Website</label>
              <input id="order-website" name="website" tabIndex={-1} autoComplete="off" value={website} onChange={(event) => setWebsite(event.target.value)} />
            </div>
          </form>
        ) : (
          <section id="order-account" aria-labelledby="order-account-heading" className="scroll-mt-6 rounded-[28px] border border-[#c3d0dd] bg-white p-5 shadow-[0_14px_40px_rgba(15,47,74,0.08)] sm:p-8">
            <h2 id="order-account-heading" className="text-xl font-semibold tracking-tight text-ocean-950 sm:text-2xl">
              Sign in to <span className="font-display font-normal italic text-ocean-700">order</span>
            </h2>
            <p className="mt-1.5 max-w-xl text-sm leading-6 text-ink-muted">
              Orders are sent from a free account, so you can follow every order, its reference and our updates in one place. Your list stays here while you sign in.
            </p>
            <div className="mt-6 max-w-md">
              <CustomerAuth defaultMode="signup" idPrefix="order-account" />
            </div>
            <p className="mt-6 text-sm text-ink-muted">
              Just have a question about a product or service?{" "}
              <Link href={{ pathname: "/contact", query: { topic: "order" } }} className="font-semibold text-ocean-800 underline decoration-ocean-300 underline-offset-4 hover:text-ocean-950">
                Send an enquiry
              </Link>{" "}
              (no account needed).
            </p>
          </section>
        )}
      </div>

      <aside aria-labelledby="order-summary-heading" className="lg:sticky lg:top-6 lg:col-span-5 xl:col-span-4">
        <div className="relative isolate overflow-hidden rounded-[28px] bg-[#0f2f4a] p-6 text-white shadow-[0_30px_80px_rgba(15,47,74,0.25)] sm:p-8">
          <div className="absolute -right-20 -top-20 -z-10 h-56 w-56 rounded-full bg-[#2b7fd6]/30 blur-3xl" aria-hidden="true" />
          <h2 id="order-summary-heading" className="text-xl font-semibold tracking-tight">
            Order <span className="font-display font-normal italic text-[#b6d9ff]">summary</span>
          </h2>

          <dl className="mt-5 space-y-3 text-sm">
            <div className="flex justify-between gap-4">
              <dt className="text-white/70">Items</dt>
              <dd className="font-semibold tabular-nums">{order.itemCount}</dd>
            </div>
            {order.purchaseTotal > 0 ? (
              <div className="flex justify-between gap-4">
                <dt className="text-white/70">Purchase</dt>
                <dd className="font-semibold tabular-nums">{formatKsh(order.purchaseTotal)}</dd>
              </div>
            ) : null}
            {order.hireTotal > 0 ? (
              <div className="flex justify-between gap-4">
                <dt className="text-white/70">Hire, for the periods chosen</dt>
                <dd className="font-semibold tabular-nums">{formatKsh(order.hireTotal)}</dd>
              </div>
            ) : null}
            <div className="flex items-baseline justify-between gap-4 border-t border-white/15 pt-4">
              <dt className="font-semibold">Estimated total</dt>
              <dd className="text-2xl font-semibold tabular-nums">{formatKsh(order.total)}</dd>
            </div>
          </dl>
          <p className="mt-2 text-xs leading-5 text-white/60">Delivery, setup and any deposit are confirmed with you before payment.</p>

          {sendError ? (
            <p role="alert" className="mt-5 flex gap-2 rounded-2xl bg-red-500/15 px-4 py-3 text-sm leading-6 text-red-100 ring-1 ring-red-300/30">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              {sendError}
            </p>
          ) : null}

          {customer ? (
            <button
              type="submit"
              form="order-form"
              disabled={sending}
              className="glass-blue-button mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full px-6 py-3.5 text-sm font-semibold disabled:opacity-80"
            >
              {sending ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Send className="h-4 w-4" aria-hidden="true" />}
              {sending ? "Sending…" : "Send order request"}
            </button>
          ) : (
            <a href="#order-account" className="glass-blue-button mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full px-6 py-3.5 text-sm font-semibold">
              <UserRound className="h-4 w-4" aria-hidden="true" />
              Sign in or create an account to order
            </a>
          )}

          <p className="mt-5 text-center text-xs leading-5 text-white/60">Questions before you order? No account needed.</p>
          <a
            href={questionHref}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-3 text-sm font-semibold transition hover:bg-white/20"
          >
            <MessageCircle className="h-4 w-4" aria-hidden="true" />
            Ask us on WhatsApp
          </a>
        </div>
      </aside>
    </div>,
  );
}
