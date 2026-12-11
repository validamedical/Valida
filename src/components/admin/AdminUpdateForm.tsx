"use client";

import { useActionState } from "react";
import { updateRecord, type FormState } from "@/lib/admin/actions";

type Props = {
  section: string;
  id: string;
  status: string;
  note: string | null;
  statuses: readonly { value: string; label: string }[];
  /** Orders only: a short message the customer sees on /order/track. */
  customerUpdate?: string | null;
};

const control = "w-full rounded-xl border border-[#c3d0dd] bg-white px-3 text-sm text-ocean-950 outline-none focus:border-ocean-700 focus:ring-4 focus:ring-ocean-100";

export function AdminUpdateForm({ section, id, status, note, statuses, customerUpdate }: Props) {
  const [state, action, pending] = useActionState<FormState, FormData>(updateRecord, {});
  const prefix = `${section}-${id}`;

  return (
    <form action={action} className="mt-5 grid gap-4 rounded-2xl border border-[#dbe4ee] bg-ocean-50/60 p-4 sm:grid-cols-2">
      <input type="hidden" name="section" value={section} />
      <input type="hidden" name="id" value={id} />
      <div>
        <label htmlFor={`${prefix}-status`} className="text-xs font-semibold text-ocean-950">
          Status
        </label>
        <select id={`${prefix}-status`} name="status" defaultValue={status} className={`${control} mt-1.5 h-11`}>
          {statuses.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>
      {customerUpdate !== undefined ? (
        <div>
          <label htmlFor={`${prefix}-customer`} className="text-xs font-semibold text-ocean-950">
            Message the customer sees when tracking
          </label>
          <input id={`${prefix}-customer`} name="customerUpdate" defaultValue={customerUpdate ?? ""} maxLength={500} placeholder="For example, delivery on Friday morning" className={`${control} mt-1.5 h-11`} />
        </div>
      ) : null}
      <div className="sm:col-span-2">
        <label htmlFor={`${prefix}-note`} className="text-xs font-semibold text-ocean-950">
          Staff note (private)
        </label>
        <textarea id={`${prefix}-note`} name="note" defaultValue={note ?? ""} rows={2} maxLength={2000} className={`${control} mt-1.5 py-2.5 leading-6`} />
      </div>
      {customerUpdate !== undefined ? (
        <p className="text-xs leading-5 text-ink-muted sm:col-span-2">
          If the customer gave an email address, they&apos;re emailed automatically when you change the status or the message above.
        </p>
      ) : null}
      <div className="flex items-center gap-3 sm:col-span-2">
        <button type="submit" disabled={pending} className="glass-blue-button inline-flex items-center rounded-full px-5 py-2.5 text-sm font-semibold disabled:cursor-wait disabled:opacity-70">
          {pending ? "Saving…" : "Save"}
        </button>
        {state.message ? (
          <p role="status" className={`text-sm ${state.ok ? "text-emerald-700" : "text-red-700"}`}>
            {state.message}
          </p>
        ) : null}
      </div>
    </form>
  );
}
