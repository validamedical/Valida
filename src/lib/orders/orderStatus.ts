/** Order statuses, in the order they normally happen, with the wording customers and staff see. */
export const ORDER_STATUSES = [
  { value: "received", label: "Order received", hint: "We have your request and will confirm stock, delivery and the final price." },
  { value: "confirmed", label: "Confirmed", hint: "Stock and price are confirmed." },
  { value: "scheduled", label: "Delivery scheduled", hint: "A delivery or collection time has been agreed." },
  { value: "delivered", label: "Delivered", hint: "The equipment has been delivered." },
  { value: "hire_active", label: "On hire", hint: "Your hire period is running." },
  { value: "completed", label: "Completed", hint: "This order is complete." },
  { value: "cancelled", label: "Cancelled", hint: "This order was cancelled." },
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number]["value"];

export const isOrderStatus = (value: unknown): value is OrderStatus => ORDER_STATUSES.some((status) => status.value === value);
export const orderStatusLabel = (value: string) => ORDER_STATUSES.find((status) => status.value === value)?.label ?? value;
