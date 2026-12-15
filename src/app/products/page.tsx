import type { Metadata } from "next";
import { ProductsPage } from "@/components/products/ProductsPage";
import { publishedProductGuides } from "@/lib/publications/publicationData";

export const metadata: Metadata = {
  title: "Products and equipment hire",
  description: "Respiratory devices, oxygen support and practical home-care equipment available to buy, hire or quote through Valida Medical.",
};

export default async function ProductsRoute({ searchParams }: { searchParams: Promise<{ [key: string]: string | string[] | undefined }> }) {
  // ?product=<id> (used by the homepage showcase) opens that product's details.
  const { product } = await searchParams;
  // Not awaited: the catalogue renders straight away and each product's guide link streams in.
  const guides = publishedProductGuides();
  return <ProductsPage productId={typeof product === "string" ? product : undefined} guides={guides} />;
}

