"use client";

import { ChevronDown } from "lucide-react";
import type { ReactNode } from "react";
import { FieldError, FieldLabel, controlClass } from "@/components/contact/ContactFormField";
import type { ReferralField } from "@/lib/referrals/referralOptions";

export const fieldId = (name: ReferralField) => `referral-${name}`;
const errorId = (name: ReferralField) => `referral-${name}-error`;

type BaseProps = {
  name: ReferralField;
  label: string;
  value: string;
  error?: string;
  required?: boolean;
  wide?: boolean;
  hint?: ReactNode;
  onChange: (name: ReferralField, value: string) => void;
};

const a11y = (name: ReferralField, error?: string, required?: boolean) => ({
  id: fieldId(name),
  name,
  required,
  "aria-invalid": error ? true : undefined,
  "aria-describedby": error ? errorId(name) : undefined,
});

const border = (error?: string) => (error ? "border-red-400" : "border-[#c3d0dd]");

export function TextField({
  name,
  label,
  value,
  error,
  required,
  wide,
  hint,
  onChange,
  type = "text",
  placeholder,
  autoComplete,
  maxLength,
  inputMode,
}: BaseProps & {
  type?: "text" | "email" | "tel" | "date";
  placeholder?: string;
  autoComplete?: string;
  maxLength?: number;
  inputMode?: "text" | "numeric" | "tel" | "email";
}) {
  return (
    <div className={wide ? "sm:col-span-2" : undefined}>
      <FieldLabel htmlFor={fieldId(name)} label={label} required={required} />
      <input
        {...a11y(name, error, required)}
        type={type}
        value={value}
        placeholder={placeholder}
        autoComplete={autoComplete}
        maxLength={maxLength}
        inputMode={inputMode}
        onChange={(event) => onChange(name, event.target.value)}
        className={`${controlClass} ${border(error)} h-12`}
      />
      {hint && !error ? <p className="mt-1.5 text-xs leading-5 text-ink-muted">{hint}</p> : null}
      <FieldError id={errorId(name)} error={error} />
    </div>
  );
}

export function SelectField({
  name,
  label,
  value,
  error,
  required,
  wide,
  hint,
  onChange,
  options,
  placeholder,
}: BaseProps & { options: readonly string[]; placeholder: string }) {
  return (
    <div className={wide ? "sm:col-span-2" : undefined}>
      <FieldLabel htmlFor={fieldId(name)} label={label} required={required} />
      <div className="relative">
        <select
          {...a11y(name, error, required)}
          value={value}
          onChange={(event) => onChange(name, event.target.value)}
          className={`${controlClass} ${border(error)} h-12 cursor-pointer appearance-none pr-11 ${value ? "" : "text-[#7b8794]"}`}
        >
          <option value="">{placeholder}</option>
          {options.map((option) => (
            <option key={option} value={option} className="text-ocean-950">
              {option}
            </option>
          ))}
        </select>
        <ChevronDown className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ocean-950" aria-hidden="true" />
      </div>
      {hint && !error ? <p className="mt-1.5 text-xs leading-5 text-ink-muted">{hint}</p> : null}
      <FieldError id={errorId(name)} error={error} />
    </div>
  );
}

export function TextAreaField({
  name,
  label,
  value,
  error,
  required,
  onChange,
  placeholder,
  maxLength,
}: BaseProps & { placeholder?: string; maxLength: number }) {
  return (
    <div>
      <FieldLabel htmlFor={fieldId(name)} label={label} required={required} />
      <textarea
        {...a11y(name, error, required)}
        rows={5}
        value={value}
        maxLength={maxLength}
        placeholder={placeholder}
        onChange={(event) => onChange(name, event.target.value)}
        className={`${controlClass} ${border(error)} min-h-36 resize-y py-3 leading-6`}
      />
      <div className="mt-1.5 flex items-start justify-between gap-4">
        <FieldError id={errorId(name)} error={error} />
        <p className="ml-auto shrink-0 text-xs text-ink-muted" aria-live="polite">
          {value.length} / {maxLength}
        </p>
      </div>
    </div>
  );
}

export { errorId as fieldErrorId };
