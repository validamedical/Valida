"use client";

import { useSyncExternalStore } from "react";
import { lineKey, sanitizeLines, type OrderLine, type OrderMode } from "@/lib/orders/orderPricing";

/**
 * The order basket lives in this browser's localStorage, so it survives reloads
 * and stays in step across open tabs. Nothing is sent until the customer sends it.
 */
const STORAGE_KEY = "valida-order";
const listeners = new Set<() => void>();
let cache: OrderLine[] | undefined;

function read(): OrderLine[] {
  if (cache) return cache;
  try {
    cache = sanitizeLines(JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "[]"));
  } catch {
    cache = [];
  }
  return cache;
}

function write(next: OrderLine[]) {
  cache = sanitizeLines(next);
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(cache));
  } catch {
    // Storage can be unavailable (private mode, full quota); the basket still works for this visit.
  }
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (event: StorageEvent) => {
    if (event.key !== STORAGE_KEY && event.key !== null) return;
    cache = undefined;
    listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

/** The basket lines, or null during server rendering and hydration (before storage can be read). */
export function useOrderLines(): OrderLine[] | null {
  return useSyncExternalStore(subscribe, read, () => null);
}

export function useOrderCount(): number | null {
  const lines = useOrderLines();
  return lines ? lines.reduce((sum, line) => sum + line.quantity, 0) : null;
}

export const orderStore = {
  /** Add a line, or replace the quantity and period of the same product and mode. */
  set(line: OrderLine) {
    const key = lineKey(line);
    const lines = read();
    write(lines.some((item) => lineKey(item) === key) ? lines.map((item) => (lineKey(item) === key ? line : item)) : [...lines, line]);
  },
  update(key: string, patch: Partial<Pick<OrderLine, "quantity" | "duration">>) {
    write(read().map((item) => (lineKey(item) === key ? { ...item, ...patch } : item)));
  },
  /** Switch a line between buying and hiring; merges into an existing line for the other mode. */
  setMode(key: string, mode: OrderMode) {
    const lines = read();
    const line = lines.find((item) => lineKey(item) === key);
    if (!line || line.mode === mode) return;
    const targetKey = lineKey({ productId: line.productId, mode });
    const target = lines.find((item) => lineKey(item) === targetKey);
    if (target) {
      write(lines.filter((item) => lineKey(item) !== key).map((item) => (lineKey(item) === targetKey ? { ...item, quantity: item.quantity + line.quantity } : item)));
    } else {
      write(lines.map((item) => (lineKey(item) === key ? { ...item, mode, duration: 1 } : item)));
    }
  },
  remove(key: string) {
    write(read().filter((item) => lineKey(item) !== key));
  },
  clear() {
    write([]);
  },
};
