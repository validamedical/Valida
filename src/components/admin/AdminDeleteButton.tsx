"use client";

import { useActionState, useEffect, useRef } from "react";
import { deleteRecord, type FormState } from "@/lib/admin/actions";

type Props = { section: string; id: string; summary: string };

export function AdminDeleteButton({ section, id, summary }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [state, action, pending] = useActionState<FormState, FormData>(deleteRecord, {});

  useEffect(() => {
    if (state.ok) dialogRef.current?.close();
  }, [state.ok]);

  return (
    <>
      <button type="button" onClick={() => dialogRef.current?.showModal()} className="rounded-full border border-red-200 bg-white px-3.5 py-2 text-xs font-semibold text-red-700 transition hover:border-red-300 hover:bg-red-50">
        Delete record
      </button>

      <dialog ref={dialogRef} className="m-auto w-[min(420px,calc(100%-24px))] rounded-2xl border border-[#dbe4ee] bg-white p-0 text-ocean-950 shadow-[0_24px_80px_rgba(15,47,74,0.25)] backdrop:bg-[#102b43]/40">
        <form action={action} className="p-5 sm:p-6">
          <input type="hidden" name="section" value={section} />
          <input type="hidden" name="id" value={id} />
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-red-700">Delete record</p>
          <h2 className="mt-2 text-lg font-semibold text-ocean-950">Are you sure?</h2>
          <p className="mt-2 text-sm leading-6 text-ink-muted">
            This will permanently remove <span className="font-semibold text-ocean-950">{summary}</span>. This action cannot be undone.
          </p>
          {state.message ? <p role="alert" className="mt-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm leading-5 text-red-700">{state.message}</p> : null}
          <div className="mt-5 flex items-center justify-end gap-2">
            <button type="button" onClick={() => dialogRef.current?.close()} className="rounded-full border border-[#c3d0dd] bg-white px-4 py-2.5 text-sm font-semibold text-ocean-800 hover:bg-ocean-50">
              Cancel
            </button>
            <button type="submit" disabled={pending} className="rounded-full bg-red-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-wait disabled:opacity-70">
              {pending ? "Deleting..." : "Delete"}
            </button>
          </div>
        </form>
      </dialog>
    </>
  );
}
