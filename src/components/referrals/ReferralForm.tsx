"use client";

import Image from "next/image";
import { ArrowLeft, ArrowRight, Check, Loader2, ShieldCheck } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { FieldError } from "@/components/contact/ContactFormField";
import { fieldErrorId, fieldId } from "@/components/referrals/ReferralFields";
import { ReferralSummary, StepPatient, StepSupport, StepTiming, StepYou } from "@/components/referrals/ReferralFormSteps";
import { ReferralSent } from "@/components/referrals/ReferralSent";
import { siteConfig } from "@/config/site";
import {
  EMPTY_REFERRAL,
  REFERRAL_STEPS,
  URGENT_OPTION,
  validateReferral,
  type ReferralErrors,
  type ReferralField,
  type ReferralValues,
} from "@/lib/referrals/referralOptions";

const stepCopy = [
  { title: "About you", hint: "So we know who to call back." },
  { title: "About the patient", hint: "Just enough to plan the first conversation." },
  { title: "Support needed", hint: "What you would like us to help with." },
  { title: "Timing", hint: "When and where, then check and send." },
];

const lastStep = REFERRAL_STEPS.length - 1;

/** The first step that has an error, and its first field with an error. */
function firstError(errors: ReferralErrors) {
  for (let step = 0; step < REFERRAL_STEPS.length; step++) {
    const field = (REFERRAL_STEPS[step].fields as readonly ReferralField[]).find((name) => errors[name]);
    if (field) return { step, field };
  }
  return null;
}

export function ReferralForm() {
  const [step, setStep] = useState(0);
  const [values, setValues] = useState<ReferralValues>(EMPTY_REFERRAL);
  const [errors, setErrors] = useState<ReferralErrors>({});
  const [trap, setTrap] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "error">("idle");
  const [reference, setReference] = useState("");

  const cardRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const pendingFocus = useRef<ReferralField | "heading" | null>(null);

  // After a step change or a failed check, move focus where the person needs to look next.
  useEffect(() => {
    const target = pendingFocus.current;
    if (!target) return;
    pendingFocus.current = null;

    const card = cardRef.current;
    if (card && card.getBoundingClientRect().top < 0) {
      const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      card.scrollIntoView({ behavior: smooth ? "smooth" : "auto", block: "start" });
    }
    if (target === "heading") headingRef.current?.focus({ preventScroll: true });
    else document.getElementById(fieldId(target))?.focus();
  }, [step, errors, reference]);

  const clearError = (name: ReferralField) =>
    setErrors((current) => {
      if (!current[name]) return current;
      const next = { ...current };
      delete next[name];
      return next;
    });

  const update = (name: ReferralField, value: string) => {
    setValues((current) => ({ ...current, [name]: value }));
    clearError(name);
  };

  const toggleService = (service: string) => {
    setValues((current) => ({
      ...current,
      services: current.services.includes(service) ? current.services.filter((item) => item !== service) : [...current.services, service],
    }));
    clearError("services");
  };

  const goTo = (target: number) => {
    setErrors({});
    pendingFocus.current = "heading";
    setStep(target);
  };

  const showErrors = (found: ReferralErrors) => {
    const first = firstError(found);
    if (!first) return false;
    pendingFocus.current = first.field;
    setErrors(found);
    setStep(first.step);
    return true;
  };

  const next = () => {
    if (showErrors(validateReferral(values, step))) return;
    goTo(step + 1);
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (step < lastStep) return next();
    if (showErrors(validateReferral(values))) return;

    setStatus("sending");
    try {
      const response = await fetch("/api/referrals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...values, website: trap }),
      });
      const result = (await response.json().catch(() => ({}))) as { reference?: string; errors?: ReferralErrors };
      if (response.status === 400 && result.errors && showErrors(result.errors)) {
        setStatus("idle");
        return;
      }
      if (!response.ok || !result.reference) throw new Error("Referral not sent");
      pendingFocus.current = null;
      setReference(result.reference);
      setStatus("idle");
    } catch {
      setStatus("error");
    }
  };

  const reset = () => {
    setValues(EMPTY_REFERRAL);
    setTrap("");
    setReference("");
    goTo(0);
  };

  const stepProps = { values, errors, update };

  return (
    <div ref={cardRef} className="scroll-mt-6 overflow-hidden rounded-[28px] border border-[#c3d0dd] bg-white shadow-[0_30px_80px_rgba(15,47,74,0.12)]">
      <div className="flex items-center gap-4 border-b border-[#dbe4ee] px-6 py-5 sm:px-9">
        <span className="relative flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full border border-ocean-200 bg-white" aria-hidden="true">
          <Image src="/logo.svg" alt="" fill sizes="48px" className="object-contain p-1" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="font-display text-2xl italic leading-tight text-ocean-950">Valida Medical Referral Form</p>
          <p className="mt-0.5 text-sm text-ink-muted">For hospitals, clinicians, care teams and families</p>
        </div>
      </div>

      {reference ? (
        <ReferralSent reference={reference} urgent={values.urgency === URGENT_OPTION} onReset={reset} />
      ) : (
        <form onSubmit={submit} noValidate className="px-6 pb-7 pt-6 sm:px-9 sm:pb-9">
          <ol className="grid grid-cols-4 gap-2" aria-label="Referral steps">
            {REFERRAL_STEPS.map((item, index) => {
              const done = index < step;
              const current = index === step;
              const marker = (
                <>
                  <span
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border text-sm font-semibold transition-colors ${
                      done ? "border-ocean-700 bg-ocean-700 text-white" : current ? "border-ocean-700 bg-white text-ocean-700 ring-4 ring-ocean-100" : "border-[#c3d0dd] bg-white text-ink-muted"
                    }`}
                    aria-hidden="true"
                  >
                    {done ? <Check className="h-4 w-4" strokeWidth={3} /> : index + 1}
                  </span>
                  <span className={`text-xs sm:text-sm ${current ? "font-semibold text-ocean-950" : "text-ink-muted"}`}>{item.title}</span>
                </>
              );
              return (
                <li key={item.title} aria-current={current ? "step" : undefined} className="relative">
                  {index > 0 ? <span className={`absolute right-[calc(50%+22px)] top-4 h-px w-[calc(100%-36px)] ${index <= step ? "bg-ocean-700" : "bg-[#dbe4ee]"}`} aria-hidden="true" /> : null}
                  {done ? (
                    <button type="button" onClick={() => goTo(index)} className="flex w-full flex-col items-center gap-1.5 rounded-xl py-1 hover:bg-ocean-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ocean-600">
                      {marker}
                      <span className="sr-only">(completed, go back to this step)</span>
                    </button>
                  ) : (
                    <div className="flex flex-col items-center gap-1.5 py-1">{marker}</div>
                  )}
                </li>
              );
            })}
          </ol>

          <div className="mt-7 border-t border-[#dbe4ee] pt-7">
            <h2 ref={headingRef} tabIndex={-1} className="text-xl font-semibold tracking-tight text-ocean-950 outline-none">
              {stepCopy[step].title}
              <span className="sr-only">, step {step + 1} of {REFERRAL_STEPS.length}</span>
            </h2>
            <p className="mt-1 text-sm text-ink-muted">{stepCopy[step].hint}</p>

            <div className="mt-6">
              {step === 0 ? <StepYou {...stepProps} /> : null}
              {step === 1 ? <StepPatient {...stepProps} /> : null}
              {step === 2 ? <StepSupport {...stepProps} toggleService={toggleService} /> : null}
              {step === 3 ? (
                <>
                  <StepTiming {...stepProps} />
                  <ReferralSummary values={values} onEdit={goTo} />

                  <div className="mt-6 flex gap-3 rounded-2xl bg-ocean-50 p-4">
                    <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-ocean-700" aria-hidden="true" />
                    <p className="text-sm leading-6 text-ink-muted">
                      Please don&apos;t attach records or prescriptions here. If we need them, we will explain how to share them securely when we call.
                    </p>
                  </div>

                  <label className="mt-5 flex cursor-pointer items-start gap-3 text-sm leading-6 text-ocean-950">
                    <input
                      id={fieldId("consent")}
                      type="checkbox"
                      checked={values.consent}
                      onChange={(event) => {
                        setValues((current) => ({ ...current, consent: event.target.checked }));
                        clearError("consent");
                      }}
                      aria-invalid={errors.consent ? true : undefined}
                      aria-describedby={errors.consent ? fieldErrorId("consent") : undefined}
                      className="mt-1 h-4 w-4 shrink-0 accent-ocean-700"
                    />
                    <span>I am authorised to share these details, and the patient or their family knows this referral is being made.</span>
                  </label>
                  <FieldError id={fieldErrorId("consent")} error={errors.consent} />
                </>
              ) : null}
            </div>

            {/* Hidden from people; bots that fill every field are quietly ignored. */}
            <div className="absolute -left-[9999px] h-px w-px overflow-hidden" aria-hidden="true">
              <label htmlFor="referral-website">Website</label>
              <input id="referral-website" name="website" type="text" tabIndex={-1} autoComplete="off" value={trap} onChange={(event) => setTrap(event.target.value)} />
            </div>
          </div>

          {status === "error" ? (
            <p className="mt-6 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm leading-6 text-red-800" role="alert">
              We couldn&apos;t send the referral just now. Please try again, or call {siteConfig.contact.phoneDisplay} and we will take it by phone.
            </p>
          ) : null}

          <div className="mt-8 flex flex-col-reverse gap-3 border-t border-[#dbe4ee] pt-6 sm:flex-row sm:items-center sm:justify-between">
            {step > 0 ? (
              <button type="button" onClick={() => goTo(step - 1)} className="inline-flex items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-semibold text-ocean-800 transition-colors hover:bg-ocean-50">
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                Back
              </button>
            ) : (
              <p className="text-sm text-ink-muted">
                <span className="text-red-500" aria-hidden="true">*</span> Required
              </p>
            )}
            <button
              type="submit"
              disabled={status === "sending"}
              className="glass-blue-button inline-flex items-center justify-center gap-2 rounded-full px-7 py-3.5 text-sm font-semibold disabled:cursor-wait disabled:opacity-70"
            >
              {status === "sending" ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  Sending…
                </>
              ) : (
                <>
                  {step < lastStep ? "Continue" : "Send referral"}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </>
              )}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
