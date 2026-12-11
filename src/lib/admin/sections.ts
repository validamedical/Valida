import { ORDER_STATUSES } from "@/lib/orders/orderStatus";

type StatusOption = { value: string; label: string };

/** Admin sections, their tables and the statuses staff can set. */
export const ADMIN_SECTIONS = {
  orders: {
    label: "Orders",
    table: "orders",
    statuses: ORDER_STATUSES.map(({ value, label }) => ({ value, label })) as StatusOption[],
    openStatuses: ["received", "confirmed", "scheduled", "hire_active"],
  },
  enquiries: {
    label: "Enquiries",
    table: "enquiries",
    statuses: [
      { value: "new", label: "New" },
      { value: "in_progress", label: "In progress" },
      { value: "closed", label: "Closed" },
    ],
    openStatuses: ["new", "in_progress"],
  },
  referrals: {
    label: "Referrals",
    table: "referrals",
    statuses: [
      { value: "new", label: "New" },
      { value: "contacted", label: "Contacted" },
      { value: "accepted", label: "Accepted" },
      { value: "declined", label: "Declined" },
      { value: "closed", label: "Closed" },
    ],
    openStatuses: ["new", "contacted"],
  },
  reviews: {
    label: "Reviews",
    table: "reviews",
    statuses: [
      { value: "pending", label: "Waiting for approval" },
      { value: "approved", label: "Approved (shown on the homepage)" },
      { value: "rejected", label: "Rejected" },
    ],
    openStatuses: ["pending"],
  },
} as const satisfies Record<string, { label: string; table: string; statuses: StatusOption[]; openStatuses: readonly string[] }>;

export type AdminSection = keyof typeof ADMIN_SECTIONS;

export const isAdminSection = (value: unknown): value is AdminSection => typeof value === "string" && value in ADMIN_SECTIONS;

export const statusLabel = (section: AdminSection, value: string) =>
  (ADMIN_SECTIONS[section].statuses as readonly StatusOption[]).find((status) => status.value === value)?.label ?? value;
