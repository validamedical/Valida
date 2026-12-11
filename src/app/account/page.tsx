import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ClipboardList, KeyRound, MessageSquareText, PackageOpen, UserRound } from "lucide-react";
import { AccountPasswordForm, AccountProfileForm, AccountSignOut } from "@/components/account/AccountControls";
import { CustomerAuth } from "@/components/account/CustomerAuth";
import { OrderResult } from "@/components/order/OrderTracker";
import { LiveRefresh } from "@/components/realtime/LiveRefresh";
import { listCustomerEnquiries, listCustomerOrders } from "@/lib/customers/customerData";
import { getCustomer } from "@/lib/customers/customerSession";
import { formatKsh } from "@/lib/orders/orderPricing";
import { orderStatusLabel } from "@/lib/orders/orderStatus";
import { orderTopic } from "@/lib/realtime/topics";

export const metadata: Metadata = {
  title: "Your account",
  description: "Sign in to send equipment orders and follow them with Valida Medical.",
  robots: { index: false },
};

type Search = Promise<{ next?: string }>;

const when = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "Africa/Nairobi" });
const card = "rounded-[28px] border border-[#c3d0dd] bg-white p-5 shadow-[0_14px_40px_rgba(15,47,74,0.08)] sm:p-8";
const FINISHED = new Set(["completed", "cancelled", "delivered"]);
const ENQUIRY_STATUS: Record<string, string> = { new: "Received", in_progress: "In progress", closed: "Answered" };

/** Only same-site paths are allowed as a return address after signing in. */
const safeNext = (value: string | undefined) => (value && /^\/(?!\/)[\w\-/?=&.%]*$/.test(value) ? value : undefined);

function Hero({ title, accent, children }: { title: string; accent: string; children?: React.ReactNode }) {
  return (
    <section className="relative isolate overflow-hidden bg-[#0f2f4a] text-white">
      <div className="absolute -left-32 -top-32 -z-10 h-96 w-96 rounded-full bg-[#2b7fd6]/25 blur-3xl" aria-hidden="true" />
      <div className="absolute -right-24 bottom-0 -z-10 h-80 w-80 rounded-full bg-[#b6d9ff]/10 blur-3xl" aria-hidden="true" />
      <div className="mx-auto max-w-7xl px-6 pb-32 pt-12 sm:px-10 sm:pt-14 lg:px-12 lg:pb-36 lg:pt-16">
        <h1 className="text-4xl font-semibold leading-[1.08] tracking-tight sm:text-5xl">
          {title} <span className="font-display font-normal italic text-[#b6d9ff]">{accent}</span>
        </h1>
        {children}
      </div>
    </section>
  );
}

export default async function AccountPage({ searchParams }: { searchParams: Search }) {
  const customer = await getCustomer();
  const { next } = await searchParams;

  if (!customer) {
    return (
      <div className="bg-white text-ocean-950">
        <Hero title="Your" accent="account.">
          <p className="mt-4 max-w-2xl text-[15px] leading-7 text-white/75 sm:text-base">
            Sign in to send equipment orders and follow each one, with its reference, status and our updates. Questions about a product or service don&apos;t need an account.
          </p>
        </Hero>
        <section className="relative z-10 mx-auto -mt-24 max-w-7xl px-4 pb-20 sm:px-10 lg:px-12">
          <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
            <div className={`${card} lg:col-span-6 xl:col-span-5`}>
              <CustomerAuth next={safeNext(next)} />
            </div>
            <div className="space-y-4 lg:col-span-6 xl:col-span-7">
              {[
                { icon: ClipboardList, title: "Every order in one place", text: "See each order's reference, items, estimated total and where it is: confirmed, scheduled, delivered or on hire." },
                { icon: PackageOpen, title: "Updates as they happen", text: "When our team updates an order, it changes here straight away, and we email you too." },
                { icon: MessageSquareText, title: "Just a question?", text: "Ask about any product or service without an account.", link: { href: "/contact", label: "Send an enquiry" } },
              ].map(({ icon: Icon, title, text, link }) => (
                <div key={title} className="flex gap-4 rounded-[22px] border border-[#dbe4ee] bg-white p-5 shadow-[0_8px_24px_rgba(15,47,74,0.05)]">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-ocean-50 text-ocean-700 ring-1 ring-ocean-200">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <h2 className="font-semibold text-ocean-950">{title}</h2>
                    <p className="mt-1 text-sm leading-6 text-ink-muted">{text}</p>
                    {link ? (
                      <Link href={link.href} className="mt-2 inline-flex items-center gap-1.5 text-sm font-semibold text-ocean-800 hover:text-ocean-950">
                        {link.label}
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </Link>
                    ) : null}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
    );
  }

  const [orders, enquiries] = await Promise.all([listCustomerOrders(customer.userId), listCustomerEnquiries(customer.userId)]);
  const inProgress = orders.filter((order) => !FINISHED.has(order.status));
  const firstName = customer.fullName.split(/\s+/)[0] || "there";

  return (
    <div className="bg-white text-ocean-950">
      {/* Each open order refreshes this page when our team updates it. */}
      {inProgress.map((order) => (
        <LiveRefresh key={order.reference} topic={orderTopic(order.reference)} />
      ))}

      <Hero title={`Hello, ${firstName}.`} accent="">
        <p className="mt-4 max-w-2xl text-[15px] leading-7 text-white/75 sm:text-base">Your orders, their progress and your enquiries, all in one place.</p>
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <Link href="/products" className="glass-blue-button inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold">
            Start a new order
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          <AccountSignOut className="border border-white/25 bg-white/10 text-white hover:bg-white/20" />
        </div>
      </Hero>

      <section className="relative z-10 mx-auto -mt-24 max-w-7xl px-4 pb-20 sm:px-10 lg:px-12">
        <dl className="grid grid-cols-3 gap-3 sm:gap-4">
          {[
            ["Orders", orders.length],
            ["In progress", inProgress.length],
            ["Enquiries", enquiries.length],
          ].map(([label, value]) => (
            <div key={label} className="rounded-[22px] border border-[#c3d0dd] bg-white p-4 shadow-[0_14px_40px_rgba(15,47,74,0.08)] sm:p-6">
              <dt className="text-xs font-medium text-ink-muted sm:text-sm">{label}</dt>
              <dd className="mt-1 text-2xl font-semibold tracking-tight text-ocean-950 sm:text-3xl">{value}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-6 grid gap-6 lg:grid-cols-12 lg:items-start">
          <div className="space-y-6 lg:col-span-8">
            <section aria-labelledby="orders-heading" className={card}>
              <h2 id="orders-heading" className="text-xl font-semibold tracking-tight text-ocean-950 sm:text-2xl">
                Your <span className="font-display font-normal italic text-ocean-700">orders</span>
              </h2>
              {orders.length ? (
                <ul className="mt-5 space-y-3">
                  {orders.map((order, index) => (
                    <li key={order.reference}>
                      <details open={index === 0} className="group rounded-[20px] border border-[#dbe4ee] bg-white open:shadow-[0_10px_30px_rgba(15,47,74,0.08)]" data-order={order.reference}>
                        <summary className="flex cursor-pointer list-none flex-wrap items-center gap-x-4 gap-y-2 px-4 py-4 sm:px-5 [&::-webkit-details-marker]:hidden">
                          <span className="min-w-0 flex-1">
                            <span className="block font-mono text-sm font-semibold text-ocean-950">{order.reference}</span>
                            <span className="mt-0.5 block text-xs text-ink-muted">
                              {when.format(new Date(order.createdAt))} · {order.items.length} item{order.items.length === 1 ? "" : "s"} · {formatKsh(order.estimatedTotal)}
                            </span>
                          </span>
                          <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ${order.status === "cancelled" ? "bg-red-50 text-red-700 ring-red-200" : FINISHED.has(order.status) ? "bg-emerald-50 text-emerald-700 ring-emerald-200" : "bg-ocean-50 text-ocean-800 ring-ocean-200"}`}>
                            {orderStatusLabel(order.status)}
                          </span>
                        </summary>
                        <div className="border-t border-[#dbe4ee] px-4 pb-5 pt-5 sm:px-6">
                          <OrderResult order={order} plain />
                        </div>
                      </details>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="mt-5 rounded-2xl border border-dashed border-[#c3d0dd] px-6 py-10 text-center">
                  <p className="text-sm text-ink-muted">No orders yet. Add equipment to your order, then send it from here.</p>
                  <Link href="/products" className="glass-blue-button mt-4 inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold">
                    Browse products
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>
              )}
            </section>

            <section aria-labelledby="enquiries-heading" className={card}>
              <h2 id="enquiries-heading" className="text-xl font-semibold tracking-tight text-ocean-950 sm:text-2xl">
                Your <span className="font-display font-normal italic text-ocean-700">enquiries</span>
              </h2>
              <p className="mt-1.5 text-sm leading-6 text-ink-muted">Questions you sent while signed in. We reply by your chosen method.</p>
              {enquiries.length ? (
                <ul className="mt-4 divide-y divide-[#dbe4ee]">
                  {enquiries.map((enquiry) => (
                    <li key={enquiry.reference} className="flex flex-wrap items-center justify-between gap-2 py-3">
                      <span>
                        <span className="block text-sm font-semibold text-ocean-950">{enquiry.topic}</span>
                        <span className="block text-xs text-ink-muted">
                          <span className="font-mono">{enquiry.reference}</span> · {when.format(new Date(enquiry.createdAt))}
                        </span>
                      </span>
                      <span className="rounded-full bg-ocean-50 px-2.5 py-1 text-xs font-semibold text-ocean-800 ring-1 ring-ocean-200">{ENQUIRY_STATUS[enquiry.status] ?? enquiry.status}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-4 text-sm text-ink-muted">None yet.</p>
              )}
              <Link href="/contact" className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-ocean-800 hover:text-ocean-950">
                Send an enquiry
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </section>
          </div>

          <aside className="space-y-6 lg:col-span-4" aria-label="Account settings">
            <section aria-labelledby="details-heading" className={card}>
              <h2 id="details-heading" className="flex items-center gap-2 text-lg font-semibold text-ocean-950">
                <UserRound className="h-5 w-5 text-ocean-700" aria-hidden="true" />
                Your details
              </h2>
              <p className="mb-4 mt-1 text-sm text-ink-muted">Used to fill in new orders.</p>
              <AccountProfileForm fullName={customer.fullName} phone={customer.phone} email={customer.email} />
            </section>
            <section aria-labelledby="security-heading" className={card}>
              <h2 id="security-heading" className="mb-4 flex items-center gap-2 text-lg font-semibold text-ocean-950">
                <KeyRound className="h-5 w-5 text-ocean-700" aria-hidden="true" />
                Password
              </h2>
              <AccountPasswordForm email={customer.email} />
            </section>
          </aside>
        </div>
      </section>
    </div>
  );
}
