"use client";

import Link from "next/link";
import { Search, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { contactAnchor } from "@/components/contact/contactData";
import { ProductCard } from "@/components/products/ProductCard";
import { ProductDialog } from "@/components/products/ProductDialog";
import { countByCategory, productCategories, products, type ProductCategory } from "@/components/products/productsData";
import type { ProductGuide } from "@/lib/publications/publicationData";

const matches = (text: string, query: string) => text.toLowerCase().includes(query);

export function ProductsCatalogue({ initialProductId, guides }: { initialProductId?: string; guides: Promise<Record<string, ProductGuide>> }) {
  const initialIndex = initialProductId ? products.findIndex((product) => product.id === initialProductId) : -1;
  const [category, setCategory] = useState<ProductCategory>("all");
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(Math.max(initialIndex, 0));
  const [session, setSession] = useState(0);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  const search = query.trim().toLowerCase();
  const visible = products.filter(
    (product) =>
      (category === "all" || product.category === category) &&
      (!search || matches(product.title, search) || matches(product.description, search) || matches(product.categoryLabel, search)),
  );

  // Page scrolling is locked by the `html:has(dialog[open])` rule in globals.css.
  const open = (index: number) => {
    setActiveIndex(index);
    setSession((value) => value + 1);
    dialogRef.current?.showModal();
    closeRef.current?.focus();
  };
  // A link to a product (e.g. from the homepage) opens its details straight away.
  useEffect(() => {
    if (initialIndex < 0) return;
    dialogRef.current?.showModal();
    closeRef.current?.focus();
  }, [initialIndex]);

  const step = (direction: 1 | -1) => setActiveIndex((index) => (index + direction + visible.length) % visible.length);

  const reset = () => {
    setCategory("all");
    setQuery("");
  };

  return (
    <section id="catalogue" aria-labelledby="catalogue-heading" className="relative z-10 mx-auto -mt-20 max-w-7xl scroll-mt-6 px-4 sm:px-10 lg:-mt-24 lg:px-12">
      {/* The toolbar card overlaps the hero, like the forms on the contact and referral pages. */}
      <div className="rounded-[28px] border border-[#c3d0dd] bg-white p-4 shadow-[0_30px_80px_rgba(15,47,74,0.14)] ring-4 ring-white/60 sm:p-6 lg:p-7">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 id="catalogue-heading" className="text-2xl font-semibold tracking-tight text-ocean-950 sm:text-3xl">
              Browse the <span className="font-display font-normal italic text-ocean-700">range</span>
            </h2>
            <p className="mt-1 text-sm text-ink-muted" aria-live="polite">
              {visible.length === products.length ? `${products.length} products` : `Showing ${visible.length} of ${products.length} products`}
            </p>
          </div>

          <div className="relative w-full lg:max-w-sm">
            <label htmlFor="product-search" className="sr-only">
              Search products
            </label>
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ocean-700" aria-hidden="true" />
            <input
              id="product-search"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search, e.g. oxygen, CPAP, bed"
              autoComplete="off"
              className="h-12 w-full rounded-full border border-[#c3d0dd] bg-white pl-11 pr-11 text-[15px] text-ocean-950 placeholder:text-ink-muted/80 focus:border-ocean-600 focus:outline-none focus:ring-2 focus:ring-ocean-600/20 [&::-webkit-search-cancel-button]:hidden"
            />
            {query ? (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Clear search"
                className="absolute right-2 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-ink-muted hover:bg-ocean-50 hover:text-ocean-950"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            ) : null}
          </div>
        </div>

        <div className="relative mt-5 border-t border-[#dbe4ee] pt-4">
          {/* Scrolls sideways on small screens; the fade hints there are more categories. */}
          <div className="-mx-4 overflow-x-auto px-4 [scrollbar-width:none] sm:mx-0 sm:px-0 [&::-webkit-scrollbar]:hidden">
            <div role="group" aria-label="Filter by category" className="flex w-max gap-2 pr-6 sm:w-auto sm:flex-wrap sm:pr-0">
              {productCategories.map((item) => {
                const active = item.id === category;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setCategory(item.id)}
                    aria-pressed={active}
                    className={`inline-flex shrink-0 items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition-colors ${
                      active ? "border-ocean-700 bg-ocean-700 text-white" : "border-[#c3d0dd] bg-white text-ocean-800 hover:border-ocean-400 hover:bg-ocean-50"
                    }`}
                  >
                    {item.label}
                    <span className={`text-xs font-medium ${active ? "text-white/75" : "text-ink-muted"}`}>{countByCategory(item.id)}</span>
                  </button>
                );
              })}
            </div>
          </div>
          <span className="pointer-events-none absolute -right-4 bottom-0 top-4 w-10 bg-gradient-to-l from-white to-transparent sm:hidden" aria-hidden="true" />
        </div>
      </div>

      {visible.length > 0 ? (
        <ul className="mt-6 grid grid-cols-2 gap-3 sm:mt-8 sm:gap-5 md:grid-cols-3 xl:grid-cols-4">
          {visible.map((product, index) => (
            <li key={product.id}>
              <ProductCard product={product} onOpen={() => open(index)} />
            </li>
          ))}
        </ul>
      ) : (
        <div className="mt-8 rounded-[24px] border border-dashed border-[#c3d0dd] bg-ocean-50/60 px-6 py-12 text-center">
          <p className="text-lg font-semibold text-ocean-950">No products match that search.</p>
          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-ink-muted">Tell us what you are looking for and we will check whether we can supply or hire it.</p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button type="button" onClick={reset} className="rounded-full border border-[#c3d0dd] bg-white px-5 py-2.5 text-sm font-semibold text-ocean-800 hover:bg-ocean-50">
              Show all products
            </button>
            <Link href={{ pathname: "/contact", query: { topic: "order", ...(query.trim() ? { product: query.trim() } : {}) }, hash: contactAnchor }} className="glass-blue-button rounded-full px-5 py-2.5 text-sm font-semibold">
              Ask us about it
            </Link>
          </div>
        </div>
      )}

      <ProductDialog dialogRef={dialogRef} closeRef={closeRef} products={visible} activeIndex={Math.min(activeIndex, Math.max(visible.length - 1, 0))} onStep={step} session={session} guides={guides} />
    </section>
  );
}
