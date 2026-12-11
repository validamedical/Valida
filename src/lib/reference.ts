/** Short, readable reference such as ORD-MJ3K9P2A-7F3C: a time part plus a random part. */
export function newReference(prefix: "ORD" | "VLD" | "ENQ") {
  return `${prefix}-${Date.now().toString(36).toUpperCase()}-${crypto.randomUUID().slice(0, 4).toUpperCase()}`;
}
