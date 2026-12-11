"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { BookOpenText, ChevronRight, House, Mail, Menu, MessageCircle, Package, Phone, ShoppingBag, Stethoscope, UserRound, X } from "lucide-react";

const phoneNumber = "+254184752651";
const phoneDisplay = "+254 184 752651";
const emailAddress = "enquiries@validamed.co.ke";

const links = [
  { label: "Home", hint: "Start here", href: "/", icon: House },
  { label: "Products", hint: "Equipment, supplies and leasing", href: "/products", icon: Package },
  { label: "Services", hint: "Assessment, therapy, equipment", href: "/services", icon: Stethoscope },
  { label: "Publications", hint: "Guides on breathing, sleep and care", href: "/publications", icon: BookOpenText },
  { label: "Order", hint: "Buy or hire equipment", href: "/order", icon: ShoppingBag },
  { label: "Your account", hint: "Your orders and their progress", href: "/account", icon: UserRound },
  { label: "Contact", hint: "Appointments, orders and training", href: "/contact", icon: MessageCircle },
];

export function MobileNav() {
  const [open, setOpen] = useState(false);
  const openButtonRef = useRef<HTMLButtonElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const wasOpen = useRef(false);

  useEffect(() => {
    if (!open) {
      if (wasOpen.current) {
        openButtonRef.current?.focus();
        wasOpen.current = false;
      }
      return;
    }

    wasOpen.current = true;
    closeButtonRef.current?.focus();

    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    };

    document.addEventListener("keydown", closeOnEscape);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", closeOnEscape);
      document.body.style.overflow = previousOverflow;
    };
  }, [open]);

  const close = () => setOpen(false);

  return (
    <>
      <button
        ref={openButtonRef}
        type="button"
        aria-label="Open navigation"
        aria-controls="mobile-nav"
        aria-expanded={open}
        onClick={() => setOpen(true)}
        className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-ocean-300 bg-white text-ocean-900 shadow-sm transition-colors hover:bg-ocean-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ocean-500 focus-visible:ring-offset-2 lg:hidden"
      >
        <Menu size={19} strokeWidth={1.8} aria-hidden="true" />
      </button>

      <div
        aria-hidden="true"
        onClick={close}
        className={`fixed inset-0 z-40 bg-ocean-950/25 backdrop-blur-[2px] transition-opacity duration-300 lg:hidden ${open ? "opacity-100" : "pointer-events-none opacity-0"}`}
      />

      <aside
        id="mobile-nav"
        aria-label="Mobile navigation"
        aria-modal={open || undefined}
        role="dialog"
        inert={!open}
        className={`fixed inset-y-0 right-0 z-50 flex h-dvh w-[min(90vw,380px)] flex-col overflow-hidden rounded-l-3xl bg-white transition-[transform,box-shadow] duration-300 ease-out motion-reduce:transition-none lg:hidden ${open ? "translate-x-0 shadow-[-24px_0_60px_rgba(17,17,17,0.14)]" : "translate-x-full shadow-none"}`}
      >
        {/* Brand header */}
        <div className="crystal-surface relative border-b border-ocean-200 px-5 pb-5 pt-5">
          <div className="flex items-start justify-between gap-3">
            <Link href="/" onClick={close} className="flex min-w-0 items-center gap-3">
              <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-white bg-white shadow-[0_6px_18px_rgba(45,127,216,0.16)]">
                <Image src="/logo-mark.svg" alt="" width={40} height={34} className="h-auto w-10" />
              </span>
              <span className="min-w-0">
                <span className="block font-display text-[1.45rem] font-normal italic leading-none tracking-[-0.02em] text-ocean-950">Valida Medical</span>
                <span className="mt-1.5 block text-[11px] leading-4 text-ink-muted">Equipment support, supplies and leasing</span>
              </span>
            </Link>
            <button
              ref={closeButtonRef}
              type="button"
              aria-label="Close navigation"
              onClick={close}
              className="glass-white-button inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ocean-500 focus-visible:ring-offset-2"
            >
              <X size={18} strokeWidth={2} aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Navigation */}
        <div className="flex-1 overflow-y-auto overscroll-contain px-4 pb-6 pt-5">
          <p className="px-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-ink-muted">Menu</p>
          <nav aria-label="Mobile navigation links" className="mt-2">
            <ul className="space-y-1">
              {links.map(({ label, hint, href, icon: Icon }, index) => (
                <li
                  key={label}
                  style={{ transitionDelay: open ? `${80 + index * 40}ms` : "0ms" }}
                  className={`transition-[opacity,transform] duration-300 ease-out motion-reduce:transition-none ${open ? "translate-x-0 opacity-100" : "translate-x-4 opacity-0"}`}
                >
                  <Link
                    href={href}
                    onClick={close}
                    className="group flex items-center gap-3.5 rounded-2xl px-2 py-2.5 transition-colors hover:bg-ocean-50 focus-visible:bg-ocean-50"
                  >
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-ocean-200 bg-ocean-100 text-ocean-800 transition-colors group-hover:border-ocean-300 group-hover:bg-white">
                      <Icon size={18} strokeWidth={1.8} aria-hidden="true" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-[15px] font-semibold leading-5 text-ocean-950">{label}</span>
                      <span className="block truncate text-xs leading-5 text-ink-muted">{hint}</span>
                    </span>
                    <ChevronRight size={17} strokeWidth={1.8} className="shrink-0 text-ocean-500 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="mt-6 rounded-2xl border border-ocean-200 bg-ocean-50 p-1.5">
            <p className="px-3 pb-1.5 pt-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-ink-muted">Talk to our team</p>
            <a href={`tel:${phoneNumber}`} onClick={close} className="flex items-center gap-3 rounded-xl bg-white px-3 py-3 text-sm font-medium text-ocean-950 shadow-[0_1px_2px_rgba(17,17,17,0.04)] transition-colors hover:text-ocean-800">
              <Phone size={16} strokeWidth={1.8} className="shrink-0 text-ocean-700" aria-hidden="true" />
              <span>{phoneDisplay}</span>
            </a>
            <a href={`mailto:${emailAddress}`} onClick={close} className="mt-1.5 flex items-center gap-3 rounded-xl bg-white px-3 py-3 text-sm text-ocean-950 shadow-[0_1px_2px_rgba(17,17,17,0.04)] transition-colors hover:text-ocean-800">
              <Mail size={16} strokeWidth={1.8} className="shrink-0 text-ocean-700" aria-hidden="true" />
              <span className="truncate">{emailAddress}</span>
            </a>
          </div>
        </div>

        {/* Sidebar footer */}
        <div className="crystal-surface relative overflow-hidden border-t border-ocean-200 px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-5">
          <Image
            src="/logo-mark.svg"
            alt=""
            width={220}
            height={188}
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-12 -right-14 h-auto w-56 opacity-[0.07]"
          />
          <div className="relative grid grid-cols-2 gap-2.5">
            <Link href="/refer-patient" onClick={close} className="glass-white-button flex items-center justify-center rounded-full px-3 py-3 text-[13px] font-semibold">
              Refer a patient
            </Link>
            <Link href="/contact" onClick={close} className="glass-blue-button flex items-center justify-center rounded-full px-3 py-3 text-[13px] font-semibold">
              Start an enquiry
            </Link>
          </div>
          <div className="relative mt-5 flex items-center gap-2.5 border-t border-ocean-200/80 pt-4">
            <Image src="/logo-mark.svg" alt="" width={22} height={19} aria-hidden="true" className="h-auto w-[22px]" />
            <p className="text-[11px] leading-4 text-ink-muted">
              <span className="font-display text-[13px] italic text-ocean-950">Valida Medical</span>
              <span className="mx-1.5 text-ocean-300" aria-hidden="true">·</span>
              &copy; {new Date().getFullYear()}
            </p>
          </div>
        </div>
      </aside>
    </>
  );
}
