"use client";

import { Check, Phone } from "lucide-react";
import { FieldError } from "@/components/contact/ContactFormField";
import { SelectField, TextAreaField, TextField, fieldErrorId, fieldId } from "@/components/referrals/ReferralFields";
import { siteConfig } from "@/config/site";
import {
  CARE_SETTINGS,
  REFERRAL_LIMITS,
  REFERRAL_SERVICES,
  REFERRER_TYPES,
  SUPPORT_LOCATIONS,
  URGENCY_OPTIONS,
  URGENT_OPTION,
  isFamilyReferrer,
  type ReferralErrors,
  type ReferralField,
  type ReferralValues,
} from "@/lib/referrals/referralOptions";

export type StepProps = {
  values: ReferralValues;
  errors: ReferralErrors;
  update: (name: ReferralField, value: string) => void;
};

const choiceCard =
  "relative flex cursor-pointer items-start gap-3 rounded-2xl border bg-white p-4 transition has-[:checked]:border-ocean-700 has-[:checked]:bg-ocean-50 has-[:checked]:shadow-[0_0_0_3px_rgba(33,103,191,0.12)] has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ocean-600 has-[:focus-visible]:ring-offset-2 hover:border-[#9fb3c8]";

export function StepYou({ values, errors, update }: StepProps) {
  const organisationLabel = REFERRER_TYPES.find((type) => type.value === values.referrerType)?.organisationLabel ?? "Hospital, practice or organisation";
  const family = isFamilyReferrer(values);

  return (
    <>
      <div className="grid gap-5 sm:grid-cols-2">
        <SelectField
          name="referrerType"
          label="Who is making this referral?"
          value={values.referrerType}
          error={errors.referrerType}
          onChange={update}
          required
          wide
          options={REFERRER_TYPES.map((type) => type.value)}
          placeholder="Select who you are"
        />
        <TextField name="referrerName" label="Your name" value={values.referrerName} error={errors.referrerName} onChange={update} required autoComplete="name" placeholder="Full name" maxLength={REFERRAL_LIMITS.shortText} />
        <TextField
          name="organisation"
          label={organisationLabel}
          value={values.organisation}
          error={errors.organisation}
          onChange={update}
          required
          placeholder={family ? "For example, daughter" : "Name of your hospital, practice or team"}
          maxLength={REFERRAL_LIMITS.shortText}
        />
        <TextField name="referrerPhone" label="Phone number" type="tel" inputMode="tel" value={values.referrerPhone} error={errors.referrerPhone} onChange={update} required autoComplete="tel" placeholder="+254 7XX XXX XXX" />
        <TextField
          name="referrerEmail"
          label="Email address"
          type="email"
          inputMode="email"
          value={values.referrerEmail}
          error={errors.referrerEmail}
          onChange={update}
          required={!family}
          autoComplete="email"
          placeholder="you@example.com"
          maxLength={REFERRAL_LIMITS.shortText}
        />
      </div>
    </>
  );
}

export function StepPatient({ values, errors, update }: StepProps) {
  return (
    <>
      <div className="grid gap-5 sm:grid-cols-2">
        <TextField
          name="patientInitials"
          label="Patient's initials"
          value={values.patientInitials}
          error={errors.patientInitials}
          onChange={update}
          required
          placeholder="For example, J.K."
          maxLength={REFERRAL_LIMITS.initials}
          hint="Initials only. We'll take full details by phone."
        />
        <TextField
          name="patientAge"
          label="Age in years"
          inputMode="numeric"
          value={values.patientAge}
          error={errors.patientAge}
          onChange={update}
          placeholder="For example, 68"
          maxLength={3}
        />
        <TextField name="location" label="Town or area" value={values.location} error={errors.location} onChange={update} required placeholder="For example, Westlands, Nairobi" maxLength={REFERRAL_LIMITS.shortText} />
        <SelectField name="setting" label="Where is the patient now?" value={values.setting} error={errors.setting} onChange={update} required options={CARE_SETTINGS} placeholder="Select where they are now" />
      </div>

      {isFamilyReferrer(values) ? null : (
        <div className="mt-7 rounded-2xl border border-[#dbe4ee] bg-ocean-50/60 p-5">
          <p className="text-sm font-semibold text-ocean-950">
            Family or caregiver contact <span className="font-normal text-ink-muted">(optional)</span>
          </p>
          <p className="mt-1 text-xs leading-5 text-ink-muted">Helpful for arranging home visits. Only add this if they have agreed to be contacted.</p>
          <div className="mt-4 grid gap-5 sm:grid-cols-2">
            <TextField name="caregiverName" label="Name and relationship" value={values.caregiverName} error={errors.caregiverName} onChange={update} placeholder="For example, Mary, daughter" maxLength={REFERRAL_LIMITS.shortText} />
            <TextField name="caregiverPhone" label="Phone number" type="tel" inputMode="tel" value={values.caregiverPhone} error={errors.caregiverPhone} onChange={update} placeholder="+254 7XX XXX XXX" />
          </div>
        </div>
      )}
    </>
  );
}

export function StepSupport({ values, errors, update, toggleService }: StepProps & { toggleService: (service: string) => void }) {
  return (
    <>
      <fieldset aria-describedby={errors.services ? fieldErrorId("services") : undefined}>
        <legend className="mb-1 text-sm font-semibold text-ocean-950">
          Which services are you requesting?<span className="text-red-500" aria-hidden="true"> *</span>
        </legend>
        <p className="mb-3 text-xs leading-5 text-ink-muted">Choose all that apply. We will confirm the right route with you.</p>
        <div className="grid gap-2.5 sm:grid-cols-2">
          {REFERRAL_SERVICES.map((service, index) => (
            <label key={service} className={`${choiceCard} items-center py-3.5 ${errors.services ? "border-red-300" : "border-[#c3d0dd]"}`}>
              <input
                id={index === 0 ? fieldId("services") : undefined}
                type="checkbox"
                checked={values.services.includes(service)}
                onChange={() => toggleService(service)}
                className="peer sr-only"
              />
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md border border-[#9fb3c8] bg-white text-transparent peer-checked:border-ocean-700 peer-checked:bg-ocean-700 peer-checked:text-white" aria-hidden="true">
                <Check className="h-3.5 w-3.5" strokeWidth={3} />
              </span>
              <span className="text-sm font-medium text-ocean-950">{service}</span>
            </label>
          ))}
        </div>
        <FieldError id={fieldErrorId("services")} error={errors.services} />
      </fieldset>

      <div className="mt-7">
        <TextAreaField
          name="reason"
          label="What support does the patient need?"
          value={values.reason}
          error={errors.reason}
          onChange={update}
          required
          maxLength={REFERRAL_LIMITS.reason}
          placeholder="For example, home physiotherapy after a COPD admission, or setting up prescribed oxygen before discharge. Please leave out names and record numbers."
        />
      </div>
    </>
  );
}

export function StepTiming({ values, errors, update }: StepProps) {
  return (
    <>
      <div className="grid gap-5 sm:grid-cols-2">
        <SelectField name="urgency" label="When is support needed?" value={values.urgency} error={errors.urgency} onChange={update} required options={URGENCY_OPTIONS} placeholder="Select how soon" />
        <SelectField name="supportLocation" label="Where should support happen?" value={values.supportLocation} error={errors.supportLocation} onChange={update} required options={SUPPORT_LOCATIONS} placeholder="Select a place" />
        {values.setting === "In hospital" ? (
          <TextField name="dischargeDate" label="Expected discharge date" type="date" value={values.dischargeDate} error={errors.dischargeDate} onChange={update} />
        ) : null}
        <TextField
          name="timingNote"
          label="Anything about timing?"
          value={values.timingNote}
          error={errors.timingNote}
          onChange={update}
          placeholder="For example, mornings only"
          maxLength={REFERRAL_LIMITS.timingNote}
          wide={values.setting !== "In hospital"}
        />
      </div>

      {values.urgency === URGENT_OPTION ? (
        <p className="mt-5 flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-900" role="note">
          <Phone className="mt-1 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>
            For urgent referrals, please also call{" "}
            <a href={`tel:${siteConfig.contact.phone}`} className="font-semibold underline underline-offset-4">
              {siteConfig.contact.phoneDisplay}
            </a>{" "}
            after sending so the team can act sooner.
          </span>
        </p>
      ) : null}
    </>
  );
}

/** A short read-back before sending, so mistakes are caught early. */
export function ReferralSummary({ values, onEdit }: { values: ReferralValues; onEdit: (step: number) => void }) {
  const rows = [
    { label: "Referred by", value: `${values.referrerName}, ${values.organisation}`, step: 0 },
    { label: "Patient", value: [values.patientInitials, values.patientAge && `${values.patientAge} years`, values.location, values.setting.toLowerCase()].filter(Boolean).join(", "), step: 1 },
    { label: "Services", value: values.services.join(", "), step: 2 },
  ];

  return (
    <dl className="mt-7 divide-y divide-[#dbe4ee] rounded-2xl border border-[#dbe4ee]">
      {rows.map((row) => (
        <div key={row.label} className="flex items-start gap-4 px-4 py-3 text-sm">
          <dt className="w-24 shrink-0 text-ink-muted">{row.label}</dt>
          <dd className="min-w-0 flex-1 font-medium text-ocean-950">{row.value}</dd>
          <button type="button" onClick={() => onEdit(row.step)} className="shrink-0 text-sm font-semibold text-ocean-700 underline decoration-ocean-300 underline-offset-4 hover:text-ocean-950">
            Edit<span className="sr-only"> {row.label.toLowerCase()}</span>
          </button>
        </div>
      ))}
    </dl>
  );
}
