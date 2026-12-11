import Image from "next/image";
import Link from "next/link";
import { siteConfig } from "@/config/site";
import { MobileNav } from "@/components/layout/MobileNav";
import { HeaderUtilityBar } from "@/components/layout/HeaderUtilityBar";
import { OrderCartLink } from "@/components/order/OrderCartLink";
import { AccountLink } from "@/components/account/AccountLink";

export function Header() {
  return (
    <header className="border-b border-ocean-200 bg-white">
      <HeaderUtilityBar />

      <div className="mx-auto flex min-h-[84px] w-full max-w-7xl items-center gap-4 px-4 sm:min-h-[92px] sm:gap-8 sm:px-6 lg:justify-center lg:gap-6 lg:px-8 xl:gap-14 xl:px-10">
        <Link href="/" aria-label={`${siteConfig.name} home`} className="flex min-w-0 flex-1 items-center gap-2.5 sm:gap-3 lg:flex-none">
          <span className="relative flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full border border-ocean-300 bg-white shadow-[0_2px_8px_rgba(16,62,81,0.08)] sm:h-14 sm:w-14">
            <Image src="/logo.svg" alt="" fill className="object-contain p-1" priority aria-hidden="true" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block whitespace-nowrap font-display text-[1.25rem] font-normal italic leading-none tracking-[-0.02em] text-ocean-950 sm:text-[1.65rem]">Valida Medical</span>
            <span className="mt-1 hidden max-w-[280px] text-[11px] leading-4 text-ink-muted sm:block lg:hidden xl:block">Cardiopulmonary physiotherapy, medical equipment, supplies and leasing.</span>
          </span>
        </Link>

        <div className="hidden items-center gap-4 lg:flex xl:gap-6">
          <nav aria-label="Main navigation" className="flex items-center gap-5 whitespace-nowrap text-sm text-ocean-800 xl:gap-7">
            <Link href="/" className="font-medium text-ocean-950">Home</Link>
            <Link href="/products" className="transition-colors hover:text-ocean-950">Products</Link>
            <Link href="/services" className="transition-colors hover:text-ocean-950">Services</Link>
            <Link href="/publications" className="transition-colors hover:text-ocean-950">Publications</Link>
            <OrderCartLink />
            <AccountLink />
            <Link href="/contact" className="glass-white-button rounded-full px-5 py-2.5 font-semibold">Contact</Link>
          </nav>
          <span className="h-7 w-px bg-ocean-300" aria-hidden="true" />
          <Link href="/refer-patient" className="glass-blue-button whitespace-nowrap rounded-full px-5 py-2.5 text-sm font-semibold">
            Refer a patient
          </Link>
        </div>

        <div className="ml-auto flex shrink-0 items-center gap-2.5 lg:hidden">
          <OrderCartLink compact />
          <AccountLink compact />
          <MobileNav />
        </div>
      </div>
    </header>
  );
}
