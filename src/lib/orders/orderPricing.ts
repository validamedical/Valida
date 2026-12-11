/**
 * Order basket rules shared by the browser (basket, totals, WhatsApp and email
 * text) and the server (which re-prices every order from the catalogue and never
 * trusts totals sent by the browser).
 */
import { isSaleOnly, products, type Product } from "@/components/products/productsData";

export type OrderMode = "buy" | "hire";
export type HireUnit = "day" | "week" | "month";

export type OrderLine = {
  productId: string;
  mode: OrderMode;
  quantity: number;
  /** Hire period in the product's own unit (days, weeks or months). Always 1 when buying. */
  duration: number;
};

export type PricedLine = OrderLine & {
  key: string;
  product: Product;
  unitPrice: number;
  total: number;
  bulkApplied: boolean;
  hireUnit?: HireUnit;
};

export type OrderContact = {
  name: string;
  phone: string;
  email: string;
  town: string;
  notes: string;
};

export const BULK_FROM = 5;
export const MAX_QUANTITY = 50;
export const MAX_LINES = 30;
export const MAX_DURATION: Record<HireUnit, number> = { day: 60, week: 26, month: 24 };
export const CONTACT_LIMITS = { short: 120, notes: 1000 };
export const EMPTY_CONTACT: OrderContact = { name: "", phone: "", email: "", town: "", notes: "" };

const toAmount = (text: string) => {
  const match = text.match(/KSh\s*([\d,]+)/);
  return match ? Number(match[1].replace(/,/g, "")) : Number.NaN;
};

/** Numeric prices read from the catalogue's display text, e.g. "KSh 15,300/month". */
export function productPricing(product: Product) {
  const retail = toAmount(product.retail);
  const bulk = toAmount(product.bulk);
  const hire = isSaleOnly(product) ? null : product.lease.match(/KSh\s*([\d,]+)\/(day|week|month)/);
  return {
    retail,
    bulk: Number.isFinite(bulk) ? bulk : retail,
    hire: hire ? { amount: Number(hire[1].replace(/,/g, "")), unit: hire[2] as HireUnit } : undefined,
  };
}

export const findProduct = (id: string) => products.find((product) => product.id === id);
export const lineKey = (line: Pick<OrderLine, "productId" | "mode">) => `${line.productId}:${line.mode}`;
export const canHire = (product: Product) => Boolean(productPricing(product).hire);

const clampInt = (value: unknown, min: number, max: number) => {
  const number = Math.floor(Number(value));
  return Number.isFinite(number) ? Math.min(max, Math.max(min, number)) : min;
};

/** Keep only valid lines for known products, with quantities and periods in range. */
export function sanitizeLines(input: unknown): OrderLine[] {
  if (!Array.isArray(input)) return [];
  const seen = new Set<string>();
  const lines: OrderLine[] = [];

  for (const raw of input) {
    if (!raw || typeof raw !== "object") continue;
    const { productId, mode, quantity, duration } = raw as Record<string, unknown>;
    const product = typeof productId === "string" ? findProduct(productId) : undefined;
    if (!product || (mode !== "buy" && mode !== "hire")) continue;

    const hire = productPricing(product).hire;
    if (mode === "hire" && !hire) continue;
    const key = lineKey({ productId: product.id, mode });
    if (seen.has(key)) continue;
    seen.add(key);

    lines.push({
      productId: product.id,
      mode,
      quantity: clampInt(quantity, 1, MAX_QUANTITY),
      duration: mode === "hire" && hire ? clampInt(duration, 1, MAX_DURATION[hire.unit]) : 1,
    });
    if (lines.length === MAX_LINES) break;
  }
  return lines;
}

export function priceOrder(lines: OrderLine[]) {
  const priced: PricedLine[] = [];
  for (const line of lines) {
    const product = findProduct(line.productId);
    if (!product) continue;
    const pricing = productPricing(product);

    if (line.mode === "hire" && pricing.hire) {
      priced.push({ ...line, key: lineKey(line), product, unitPrice: pricing.hire.amount, total: pricing.hire.amount * line.quantity * line.duration, bulkApplied: false, hireUnit: pricing.hire.unit });
    } else {
      const bulkApplied = line.quantity >= BULK_FROM && pricing.bulk < pricing.retail;
      const unitPrice = bulkApplied ? pricing.bulk : pricing.retail;
      priced.push({ ...line, key: lineKey(line), product, unitPrice, total: unitPrice * line.quantity, bulkApplied });
    }
  }

  const purchaseTotal = priced.filter((line) => line.mode === "buy").reduce((sum, line) => sum + line.total, 0);
  const hireTotal = priced.filter((line) => line.mode === "hire").reduce((sum, line) => sum + line.total, 0);
  const itemCount = priced.reduce((sum, line) => sum + line.quantity, 0);
  return { lines: priced, purchaseTotal, hireTotal, total: purchaseTotal + hireTotal, itemCount };
}

export type PricedOrder = ReturnType<typeof priceOrder>;

export const formatKsh = (amount: number) => `KSh ${Math.round(amount).toLocaleString("en-US")}`;
export const periodLabel = (unit: HireUnit, count: number) => `${count} ${unit}${count === 1 ? "" : "s"}`;

/** "Buy × 2 at KSh 85,000 each" or "Hire × 1 for 3 months at KSh 6,000/month". */
export function lineSummary(line: PricedLine) {
  if (line.mode === "hire" && line.hireUnit) {
    return `Hire × ${line.quantity} for ${periodLabel(line.hireUnit, line.duration)} at ${formatKsh(line.unitPrice)}/${line.hireUnit}`;
  }
  return `Buy × ${line.quantity} at ${formatKsh(line.unitPrice)} each${line.bulkApplied ? " (bulk price)" : ""}`;
}

/** Plain-text order used for WhatsApp, email and the team notification. */
export function orderMessage(order: PricedOrder, contact: OrderContact, reference?: string) {
  const lines = order.lines.map((line, index) => `${index + 1}. ${line.product.title}\n   ${lineSummary(line)} = ${formatKsh(line.total)}`);
  const totals = [
    order.purchaseTotal > 0 ? `Purchase subtotal: ${formatKsh(order.purchaseTotal)}` : "",
    order.hireTotal > 0 ? `Hire subtotal: ${formatKsh(order.hireTotal)}` : "",
    `Estimated total: ${formatKsh(order.total)}`,
  ].filter(Boolean);
  const details = [
    `Name: ${contact.name}`,
    `Phone: ${contact.phone}`,
    contact.email ? `Email: ${contact.email}` : "",
    `Delivery town or area: ${contact.town}`,
    contact.notes ? `Notes: ${contact.notes}` : "",
  ].filter(Boolean);

  return [
    reference ? `Order request ${reference}` : "Hello Valida Medical, I would like to order the following:",
    "",
    ...lines,
    "",
    ...totals,
    "",
    ...details,
    "",
    "Please confirm availability, delivery and the final price.",
  ].join("\n");
}

const looksLikePhone = (value: string) => /^[+\d\s()-]+$/.test(value) && value.replace(/\D/g, "").length >= 9 && value.replace(/\D/g, "").length <= 15;

export function toOrderContact(input: unknown): OrderContact {
  const source = input && typeof input === "object" ? (input as Record<string, unknown>) : {};
  const text = (name: keyof OrderContact, max: number) => (typeof source[name] === "string" ? (source[name] as string).trim().slice(0, max) : "");
  return {
    name: text("name", CONTACT_LIMITS.short),
    phone: text("phone", CONTACT_LIMITS.short),
    email: text("email", CONTACT_LIMITS.short),
    town: text("town", CONTACT_LIMITS.short),
    notes: text("notes", CONTACT_LIMITS.notes),
  };
}

export function validateOrderContact(contact: OrderContact) {
  const errors: Partial<Record<keyof OrderContact, string>> = {};
  if (!contact.name.trim()) errors.name = "Add your name.";
  if (!contact.phone.trim()) errors.phone = "Add a phone number we can reach you on.";
  else if (!looksLikePhone(contact.phone.trim())) errors.phone = "Check the phone number, for example +254 712 345678.";
  if (contact.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact.email.trim())) errors.email = "Check the email address.";
  if (!contact.town.trim()) errors.town = "Add the town or area for delivery.";
  return errors;
}
