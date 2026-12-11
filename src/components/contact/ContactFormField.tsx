"use client";

import { ChevronDown } from "lucide-react";
import type { FieldSpec } from "@/components/contact/contactData";

export const controlClass =
  "block w-full rounded-xl border bg-white px-4 text-sm text-ocean-950 outline-none transition placeholder:text-[#9aa5b1] hover:border-[#9fb3c8] focus:border-ocean-700 focus:ring-4 focus:ring-ocean-100";

type FieldProps = {
  field: FieldSpec;
  value: string;
  error?: string;
  onChange: (name: string, value: string) => void;
};

export function FieldLabel({ htmlFor, label, required }: { htmlFor: string; label: string; required?: boolean }) {
  return (
    <label htmlFor={htmlFor} className="mb-2 block text-sm font-semibold text-ocean-950">
      {label}
      {required ? (
        <span className="text-red-500" aria-hidden="true">
          {" "}*
        </span>
      ) : (
        <span className="font-normal text-ink-muted"> (optional)</span>
      )}
    </label>
  );
}

export function FieldError({ id, error }: { id: string; error?: string }) {
  if (!error) return null;
  return (
    <p id={id} className="mt-1.5 text-sm text-red-600">
      {error}
    </p>
  );
}

export function ContactFormField({ field, value, error, onChange }: FieldProps) {
  const id = `field-${field.name}`;
  const errorId = `${id}-error`;
  const shared = {
    id,
    name: field.name,
    value,
    required: field.required,
    "aria-invalid": error ? true : undefined,
    "aria-describedby": error ? errorId : undefined,
  };
  const border = error ? "border-red-400" : "border-[#c3d0dd]";

  return (
    <div className={field.wide ? "sm:col-span-2" : undefined}>
      <FieldLabel htmlFor={id} label={field.label} required={field.required} />
      {field.type === "select" ? (
        <div className="relative">
          <select
            {...shared}
            onChange={(event) => onChange(field.name, event.target.value)}
            className={`${controlClass} ${border} h-12 cursor-pointer appearance-none pr-11 ${value ? "" : "text-[#7b8794]"}`}
          >
            <option value="">{field.placeholder ?? "Select an option"}</option>
            {field.options?.map((option) => (
              <option key={option} value={option} className="text-ocean-950">
                {option}
              </option>
            ))}
          </select>
          <ChevronDown className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ocean-950" aria-hidden="true" />
        </div>
      ) : (
        <input
          {...shared}
          type={field.type}
          min={field.type === "number" ? 1 : undefined}
          inputMode={field.type === "number" ? "numeric" : undefined}
          autoComplete={field.type === "email" ? "email" : field.type === "tel" ? "tel" : undefined}
          placeholder={field.placeholder}
          onChange={(event) => onChange(field.name, event.target.value)}
          className={`${controlClass} ${border} h-12`}
        />
      )}
      <FieldError id={errorId} error={error} />
    </div>
  );
}
