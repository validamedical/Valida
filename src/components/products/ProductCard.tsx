"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowUpRight, Check, Plus } from "lucide-react";
import { orderStore, useOrderLines } from "@/components/order/orderStore";
import { isSaleOnly, shortLease, type Product } from "@/components/products/productsData";

type ProductCardProps = {
  product: Product;
  /** Opens the details dialog (catalogue). */
  onOpen?: () => void;
  /** Or links somewhere instead, e.g. from the homepage to the product on /products. */
  href?: string;
};

const mainClass =
  "flex h-full w-full flex-col overflow-hidden rounded-[inherit] text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ocean-600 focus-visible:ring-offset-2";

/** A compact card that opens the product's details, with a quick "add to order". Two per row on phones. */
export function ProductCard({ product, onOpen, href }: ProductCardProps) {
  const router = useRouter();
  const lines = useOrderLines();
  const inOrder = lines?.some((line) => line.productId === product.id) ?? false;

  const body = (
    <>
      <span className="relative block aspect-[3/2] w-full overflow-hidden bg-ocean-50">
        <Image
          src={product.image}
          alt=""
          fill
          sizes="(min-width: 1280px) 290px, (min-width: 768px) 31vw, 48vw"
          className="object-cover transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none"
        />
        <span
          className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full border border-white/80 bg-white/95 text-ocean-700 shadow-[0_4px_10px_rgba(15,47,74,0.18)] transition-colors group-hover:border-ocean-700 group-hover:bg-ocean-700 group-hover:text-white sm:right-3 sm:top-3 sm:h-8 sm:w-8"
          aria-hidden="true"
        >
          <ArrowUpRight className="h-4 w-4" />
        </span>
      </span>

      <span className="flex flex-1 flex-col p-3 sm:p-5">
        <span className="text-[11px] font-medium text-ocean-700 sm:text-xs">{product.categoryLabel}</span>
        <span className="mt-1 line-clamp-2 text-[13px] font-semibold leading-[18px] text-ocean-950 sm:text-base sm:leading-6">
          {product.title}
          <span className="sr-only">, {href ? "view product" : "view details and prices"}</span>
        </span>
        <span className="mt-2 hidden text-sm leading-6 text-ink-muted sm:line-clamp-2">{product.description}</span>

        <span className="mt-auto block pt-3 sm:pt-4">
          <span className="block border-t border-[#dbe4ee] pt-2.5 sm:pt-3.5">
            <span className="block text-sm font-semibold leading-5 text-ocean-950 sm:text-lg sm:leading-6">{product.retail}</span>
            <span className="mt-0.5 block text-[11px] leading-4 text-ink-muted sm:text-xs sm:leading-5">
              {isSaleOnly(product) ? "Purchase only" : `Hire ${shortLease(product)}`}
            </span>
          </span>
        </span>
      </span>
    </>
  );

  return (
    <div className="group relative h-full rounded-[20px] border border-[#dbe4ee] bg-white shadow-[0_6px_18px_rgba(15,47,74,0.05)] transition-[border-color,box-shadow,translate] duration-200 hover:-translate-y-0.5 hover:border-ocean-300 hover:shadow-[0_16px_34px_rgba(15,47,74,0.12)] motion-reduce:transition-none motion-reduce:hover:translate-y-0 sm:rounded-[24px]">
      {href ? (
        <Link href={href} className={mainClass}>
          {body}
        </Link>
      ) : (
        <button type="button" onClick={onOpen} aria-haspopup="dialog" className={mainClass}>
          {body}
        </button>
      )}

      {/* Sits on the photo's bottom-right corner: an overlay with the photo's proportions positions it. */}
      <div className="pointer-events-none absolute inset-x-0 top-0 aspect-[3/2]">
        {/* One button for both states, so keyboard focus stays put after adding. */}
        <button
          type="button"
          onClick={() => (inOrder ? router.push("/order") : orderStore.set({ productId: product.id, mode: "buy", quantity: 1, duration: 1 }))}
          aria-label={inOrder ? `${product.title} is in your order. View order` : `Add ${product.title} to your order`}
          className={`pointer-events-auto absolute bottom-2 right-2 inline-flex h-9 items-center justify-center gap-1.5 rounded-full border px-2.5 text-xs font-semibold shadow-[0_6px_14px_rgba(15,47,74,0.2)] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ocean-600 focus-visible:ring-offset-2 sm:bottom-3 sm:right-3 sm:px-3.5 ${
            inOrder ? "border-ocean-700 bg-ocean-700 text-white hover:bg-ocean-800" : "border-white bg-white text-ocean-800 hover:border-ocean-700 hover:bg-ocean-700 hover:text-white"
          }`}
        >
          {inOrder ? <Check className="h-4 w-4" aria-hidden="true" /> : <Plus className="h-4 w-4" aria-hidden="true" />}
          <span className="hidden sm:inline">{inOrder ? "In order" : "Add"}</span>
        </button>
      </div>
    </div>
  );
}
