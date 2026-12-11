"use client";

import { Plus, X } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";

type ServiceModalProps = {
  title: string;
  summary: string;
  points: string[];
};

export function ServiceModal({ title, summary, points }: ServiceModalProps) {
  const [open, setOpen] = useState(false);
  const titleId = useId();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;

    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };

    const trigger = triggerRef.current;
    closeRef.current?.focus();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", closeOnEscape);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", closeOnEscape);
      trigger?.focus();
    };
  }, [open]);

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        className="glass-white-button inline-flex items-center justify-center gap-2 rounded-full px-6 py-3.5 text-sm font-semibold"
      >
        <Plus className="h-4 w-4" aria-hidden="true" />
        Read more
        <span className="sr-only">about {title}</span>
      </button>

      {open ? (
        <div
          className="fixed inset-0 z-[60] flex items-end justify-center bg-ocean-950/35 p-3 backdrop-blur-sm sm:items-center sm:p-6"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setOpen(false);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            className="max-h-[min(88svh,620px)] w-full max-w-xl overflow-y-auto rounded-[24px] border border-ocean-200 bg-white p-6 shadow-[0_24px_80px_rgba(17,17,17,0.2)] sm:p-8"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-5">
              <div>
                <h3 id={titleId} className="text-2xl font-semibold tracking-tight text-ocean-950">{title}</h3>
              </div>
              <button
                ref={closeRef}
                type="button"
                onClick={() => setOpen(false)}
                aria-label={`Close ${title} details`}
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-ocean-200 text-ocean-800 transition-colors hover:bg-ocean-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ocean-500"
              >
                <X size={18} strokeWidth={1.8} aria-hidden="true" />
              </button>
            </div>
            <p className="mt-5 text-sm leading-6 text-ink-muted">{summary}</p>
            <ul className="mt-6 space-y-3 border-t border-ocean-200 pt-5">
              {points.map((point) => (
                <li key={point} className="flex items-start gap-3 text-sm leading-6 text-ink-muted">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-ocean-500" aria-hidden="true" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
            <p className="mt-6 border-t border-ocean-100 pt-4 text-xs leading-5 text-ink-muted">Availability, referral requirements and the final plan are confirmed with the Valida Medical team before booking.</p>
          </div>
        </div>
      ) : null}
    </>
  );
}
