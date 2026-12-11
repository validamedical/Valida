import { AdminUpdateForm } from "@/components/admin/AdminUpdateForm";
import { AdminDeleteButton } from "@/components/admin/AdminDeleteButton";
import { ADMIN_SECTIONS, statusLabel, type AdminSection } from "@/lib/admin/sections";
import { formatKsh, periodLabel, type HireUnit } from "@/lib/orders/orderPricing";

type Row = Record<string, unknown>;

const when = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "Africa/Nairobi" });
const text = (value: unknown) => (value === null || value === undefined || value === "" ? "" : String(value));
const date = (value: unknown) => (value ? when.format(new Date(String(value))) : "");

/** Label/value pairs, skipping empty values. Phone and email become links. */
function Details({ items }: { items: [string, unknown][] }) {
  return (
    <dl className="grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2 lg:grid-cols-3">
      {items
        .filter(([, value]) => text(value))
        .map(([label, value]) => {
          const shown = text(value);
          const link = /phone/i.test(label) ? `tel:${shown.replace(/[^\d+]/g, "")}` : /email/i.test(label) ? `mailto:${shown}` : null;
          return (
            <div key={label} className="min-w-0">
              <dt className="text-xs font-semibold text-ink-muted">{label}</dt>
              <dd className="mt-0.5 break-words text-ocean-950">
                {link ? (
                  <a href={link} className="text-ocean-800 underline decoration-ocean-300 underline-offset-4 hover:text-ocean-950">
                    {shown}
                  </a>
                ) : (
                  shown
                )}
              </dd>
            </div>
          );
        })}
    </dl>
  );
}

function Block({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="mt-4">
      <p className="text-xs font-semibold text-ink-muted">{label}</p>
      <p className="mt-1 whitespace-pre-wrap rounded-xl bg-ocean-50/70 px-4 py-3 text-sm leading-6 text-ocean-950">{children}</p>
    </div>
  );
}

function OrderBody({ row }: { row: Row }) {
  const items = ((row.order_items as Row[]) ?? []).sort((a, b) => Number(a.position) - Number(b.position));
  return (
    <>
      <Details
        items={[
          ["Customer", row.customer_name],
          ["Phone", row.customer_phone],
          ["Email", row.customer_email],
          ["Delivery town or area", row.delivery_town],
          ["Purchase subtotal", Number(row.purchase_total) > 0 ? formatKsh(Number(row.purchase_total)) : ""],
          ["Hire subtotal", Number(row.hire_total) > 0 ? formatKsh(Number(row.hire_total)) : ""],
        ]}
      />
      <ul className="mt-4 divide-y divide-[#dbe4ee] rounded-xl border border-[#dbe4ee] text-sm">
        {items.map((item) => (
          <li key={String(item.id)} className="flex items-start justify-between gap-4 px-4 py-2.5">
            <span>
              <span className="block font-medium text-ocean-950">{text(item.product_title)}</span>
              <span className="block text-xs text-ink-muted">
                {item.mode === "hire" && item.hire_unit
                  ? `Hire × ${item.quantity} for ${periodLabel(item.hire_unit as HireUnit, Number(item.duration))} at ${formatKsh(Number(item.unit_price))}/${item.hire_unit}`
                  : `Buy × ${item.quantity} at ${formatKsh(Number(item.unit_price))}${item.bulk_applied ? " (bulk)" : ""}`}
              </span>
            </span>
            <span className="shrink-0 font-semibold text-ocean-950">{formatKsh(Number(item.line_total))}</span>
          </li>
        ))}
      </ul>
      {text(row.notes) ? <Block label="Customer notes">{text(row.notes)}</Block> : null}
    </>
  );
}

function EnquiryBody({ row }: { row: Row }) {
  const details = (row.details ?? {}) as Record<string, string>;
  return (
    <>
      <Details
        items={[
          ["Name", row.full_name],
          ["Phone", row.phone],
          ["Email", row.email],
          ["Location", row.location],
          ["Organisation", row.organisation],
          ["Enquiry is for", row.enquiry_for],
          ["Reply by", row.reply_by],
          ["Best time", row.reply_time],
          ...Object.entries(details).map(([key, value]) => [key.replace(/([A-Z])/g, " $1").replace(/^./, (c) => c.toUpperCase()), value] as [string, unknown]),
        ]}
      />
      <Block label="Message">{text(row.message)}</Block>
    </>
  );
}

function ReferralBody({ row }: { row: Row }) {
  return (
    <>
      <Details
        items={[
          ["Referrer", `${text(row.referrer_name)} (${text(row.referrer_type)})`],
          ["Organisation or relationship", row.organisation],
          ["Referrer phone", row.referrer_phone],
          ["Referrer email", row.referrer_email],
          ["Patient initials", row.patient_initials],
          ["Age", row.patient_age],
          ["Town or area", row.patient_location],
          ["Currently", row.care_setting],
          ["Caregiver", row.caregiver_name],
          ["Caregiver phone", row.caregiver_phone],
          ["Needed", `${text(row.urgency)}${row.timing_note ? ` (${text(row.timing_note)})` : ""}`],
          ["Where", row.support_location],
          ["Expected discharge", row.discharge_date],
          ["Services", ((row.services as string[]) ?? []).join(", ")],
        ]}
      />
      <Block label="Support needed">{text(row.reason)}</Block>
    </>
  );
}

function ReviewBody({ row }: { row: Row }) {
  return (
    <>
      <Details
        items={[
          ["Rating", `${text(row.rating)} / 5`],
          ["Service", row.service],
          ["Shown as", row.display_name],
          ["Name given (private)", row.reviewer_name],
          ["Highlights", ((row.highlights as string[]) ?? []).join(", ")],
          ["Moderated", date(row.moderated_at)],
        ]}
      />
      <Block label="Review">{text(row.body)}</Block>
    </>
  );
}

const summary: Record<AdminSection, (row: Row) => { title: string; meta: string; flag?: string }> = {
  orders: (row) => ({ title: `${text(row.customer_name)} · ${formatKsh(Number(row.estimated_total))}`, meta: `${text(row.reference)} · ${text(row.item_count)} item(s) · ${text(row.delivery_town)}` }),
  enquiries: (row) => ({ title: `${text(row.full_name)} · ${text(row.topic_label)}`, meta: `${text(row.reference)} · ${text(row.location)}`, flag: (row.details as Record<string, string>)?.kind === "Complaint" ? "Complaint" : undefined }),
  referrals: (row) => ({ title: `${text(row.patient_initials)} · ${((row.services as string[]) ?? [])[0] ?? ""}`, meta: `${text(row.reference)} · from ${text(row.referrer_name)}, ${text(row.organisation)}`, flag: row.is_urgent ? "Urgent" : undefined }),
  reviews: (row) => ({ title: `${"★".repeat(Number(row.rating))} · ${text(row.display_name)}`, meta: text(row.service) }),
};

const bodies: Record<AdminSection, (props: { row: Row }) => React.ReactNode> = { orders: OrderBody, enquiries: EnquiryBody, referrals: ReferralBody, reviews: ReviewBody };

export function AdminRecords({ section, rows, canDelete = true }: { section: AdminSection; rows: Row[]; canDelete?: boolean }) {
  const config = ADMIN_SECTIONS[section];
  const Body = bodies[section];

  if (rows.length === 0) {
    return <p className="mt-8 rounded-2xl border border-dashed border-[#c3d0dd] bg-white px-6 py-10 text-center text-sm text-ink-muted">Nothing here right now.</p>;
  }

  return (
    <ul className="mt-6 space-y-3">
      {rows.map((row) => {
        const head = summary[section](row);
        const id = String(row.id);
        return (
          <li key={id}>
            <details className="group rounded-[20px] border border-[#dbe4ee] bg-white shadow-[0_8px_24px_rgba(15,47,74,0.05)] open:shadow-[0_14px_40px_rgba(15,47,74,0.1)]">
              <summary className="flex cursor-pointer list-none flex-wrap items-center gap-x-4 gap-y-2 px-5 py-4 [&::-webkit-details-marker]:hidden">
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-ocean-950">{head.title}</span>
                    {head.flag ? <span className="rounded-full bg-red-50 px-2 py-0.5 text-[11px] font-semibold text-red-700 ring-1 ring-red-200">{head.flag}</span> : null}
                  </span>
                  <span className="mt-0.5 block truncate text-xs text-ink-muted">{head.meta}</span>
                </span>
                <span className="text-xs text-ink-muted">{date(row.created_at)}</span>
                <span className="rounded-full bg-ocean-50 px-2.5 py-1 text-xs font-semibold text-ocean-800 ring-1 ring-ocean-200">{statusLabel(section, text(row.status)).replace(/ \(.*\)$/, "")}</span>
              </summary>
              <div className="border-t border-[#dbe4ee] px-5 pb-5 pt-4">
                <Body row={row} />
                <AdminUpdateForm
                  section={section}
                  id={id}
                  status={text(row.status)}
                  note={section === "reviews" ? (row.moderator_note as string | null) : (row.staff_note as string | null)}
                  statuses={config.statuses}
                  customerUpdate={section === "orders" ? ((row.customer_update as string | null) ?? null) : undefined}
                />
                {canDelete ? (
                  <div className="mt-3 flex justify-end">
                    <AdminDeleteButton section={section} id={id} summary={head.title} />
                  </div>
                ) : null}
              </div>
            </details>
          </li>
        );
      })}
    </ul>
  );
}
