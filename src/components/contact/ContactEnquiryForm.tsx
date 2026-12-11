"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Info } from "lucide-react";
import { useRef, useState, type FormEvent } from "react";
import { ContactFormField, FieldError, FieldLabel, controlClass } from "@/components/contact/ContactFormField";
import { ContactFormReady } from "@/components/contact/ContactFormReady";
import { ContactFormSent } from "@/components/contact/ContactFormSent";
import type { FieldSpec, TopicId } from "@/components/contact/contactData";
import { baseFields, buildEnquiry, enquiryFields, topicField, topicFor, validateEnquiry, type EnquiryErrors, type EnquiryValues } from "@/lib/enquiries/enquiryForm";
import { siteConfig } from "@/config/site";

type Values = EnquiryValues;
type Errors = EnquiryErrors;
type Status = { state: "idle" } | { state: "sending" } | { state: "sent"; reference: string } | { state: "offline"; subject: string; body: string; message: string };

const formTopicLabel = (id?: TopicId) => (topicField.options ?? []).find((label) => topicFor({ topic: label })?.id === id) ?? "";

function SectionHeading({ step, title, hint }: { step: number; title: string; hint?: string }) {
  return (
    <div className="mb-5 flex items-center gap-3">
      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-ocean-700 text-xs font-semibold text-white" aria-hidden="true">
        {step}
      </span>
      <h3 className="text-sm font-semibold text-ocean-950">
        {title}
        {hint ? <span className="font-normal text-ink-muted"> · {hint}</span> : null}
      </h3>
      <span className="h-px flex-1 bg-[#dbe4ee]" aria-hidden="true" />
    </div>
  );
}

export function ContactEnquiryForm({ initialTopic, initialValues }: { initialTopic?: TopicId; initialValues?: Values }) {
  const initialLabel = formTopicLabel(initialTopic);
  const [values, setValues] = useState<Values>({ ...initialValues, topic: initialLabel });
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<Status>({ state: "idle" });
  const [trap, setTrap] = useState("");
  const formRef = useRef<HTMLFormElement>(null);

  const topic = topicFor(values);
  const topicFields = topic?.fields ?? [];

  const update = (name: string, value: string) => {
    setValues((current) => ({ ...current, [name]: value }));
    setErrors((current) => {
      if (!current[name]) return current;
      const next = { ...current };
      delete next[name];
      return next;
    });
  };

  const focusFirst = (found: Errors) => {
    const firstInvalid = enquiryFields(values).map((spec) => spec.name).concat("message", "consent").find((name) => found[name]);
    if (firstInvalid) formRef.current?.querySelector<HTMLElement>(`[name="${firstInvalid}"]`)?.focus();
    return Boolean(firstInvalid);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (status.state === "sending") return;
    const found = validateEnquiry(values);
    setErrors(found);
    if (focusFirst(found)) return;

    setStatus({ state: "sending" });
    try {
      const response = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...values, website: trap }),
      });
      const result = (await response.json().catch(() => ({}))) as { reference?: string; error?: string; errors?: Errors };
      if (response.status === 400 && result.errors) {
        setErrors(result.errors);
        setStatus({ state: "idle" });
        focusFirst(result.errors);
        return;
      }
      if (!response.ok || !result.reference) throw new Error(result.error || "Enquiry not sent");
      setStatus({ state: "sent", reference: result.reference });
    } catch (error) {
      // Nothing is lost: hand the filled-in enquiry to WhatsApp or email instead.
      const message = error instanceof Error && error.message && error.message !== "Enquiry not sent" && !error.message.startsWith("Failed") ? error.message : "We couldn't send your enquiry online just now.";
      setStatus({ state: "offline", ...buildEnquiry(values), message });
    }
  };

  const field = (spec: FieldSpec) => (
    <ContactFormField key={spec.name} field={spec} value={values[spec.name] ?? ""} error={errors[spec.name]} onChange={update} />
  );

  return (
    <div className="rounded-[28px] border border-[#c3d0dd] bg-white p-6 shadow-[0_30px_80px_rgba(15,47,74,0.14)] ring-4 ring-white/60 sm:p-9">
      <header className="flex items-center gap-4">
        <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full border border-[#c3d0dd] bg-white p-2 shadow-[0_4px_14px_rgba(15,47,74,0.08)]">
          <Image src="/logo.svg" alt={`${siteConfig.name} logo`} width={48} height={50} className="h-auto w-full" />
        </span>
        <div className="min-w-0">
          <h2 id="enquiry-heading" className="font-display text-2xl font-semibold italic leading-tight text-ocean-950 sm:text-[1.7rem]">
            {siteConfig.name} Enquiry Form
          </h2>
          <p className="mt-0.5 text-sm text-ink-muted">Appointments, referrals, equipment and training desk</p>
        </div>
      </header>
      <p className="mt-5 text-sm leading-6 text-ink-muted sm:text-[15px] sm:leading-7">
        Tell us what you need and who it is for. We use these details to route your enquiry to the right person and agree the most appropriate next step.
      </p>
      <div className="my-7 h-px bg-[#dbe4ee]" />

      {status.state === "sent" ? (
        <ContactFormSent reference={status.reference} replyBy={values.replyBy} />
      ) : status.state === "offline" ? (
        <ContactFormReady subject={status.subject} body={status.body} notice={status.message} onEdit={() => setStatus({ state: "idle" })} />
      ) : (
        <form ref={formRef} noValidate onSubmit={handleSubmit} aria-labelledby="enquiry-heading">
          {/* Hidden from people; bots tend to fill it in. */}
          <div className="absolute -left-[9999px] h-px w-px overflow-hidden" aria-hidden="true">
            <label htmlFor="enquiry-website">Website</label>
            <input id="enquiry-website" name="website" type="text" tabIndex={-1} autoComplete="off" value={trap} onChange={(event) => setTrap(event.target.value)} />
          </div>
          <SectionHeading step={1} title="Your enquiry" />
          <div className="grid gap-5">{field(topicField)}</div>
          <p className="mt-2.5 text-sm text-ink-muted">
            Referring a patient?{" "}
            <Link href="/refer-patient" className="font-semibold text-ocean-800 underline decoration-ocean-300 underline-offset-4 hover:text-ocean-950">
              Use the referral form
            </Link>
          </p>

          {topic && topicFields.length > 0 ? (
            <fieldset key={topic.id} className="mt-5 rounded-2xl border border-[#c3d0dd] bg-ocean-50/70 p-5 sm:p-6">
              <legend className="sr-only">Details about your request</legend>
              <p className="flex items-center gap-2 text-sm font-semibold text-ocean-800" aria-hidden="true">
                <span className="h-1.5 w-1.5 rounded-full bg-ocean-700" />
                {topic.label}
              </p>
              <div className="mt-4 grid gap-x-5 gap-y-5 sm:grid-cols-2">{topicFields.map(field)}</div>
            </fieldset>
          ) : null}

          <div className="mt-9">
            <SectionHeading step={2} title="Your details" />
            <div className="grid gap-x-5 gap-y-5 sm:grid-cols-2">
              {field(baseFields.fullName)}
              {field(baseFields.phone)}
              {field(baseFields.email)}
              {field(baseFields.location)}
              {field(baseFields.enquiryFor)}
              {field(baseFields.organisation)}
            </div>
          </div>

          <div className="mt-9">
            <SectionHeading step={3} title="Your message" />
            <div className="grid gap-x-5 gap-y-5 sm:grid-cols-2">
              {field(baseFields.replyBy)}
              {field(baseFields.replyTime)}

              <div className="sm:col-span-2">
                <FieldLabel htmlFor="field-message" label="Brief explanation of your enquiry" required />
                <textarea
                  id="field-message"
                  name="message"
                  rows={5}
                  value={values.message ?? ""}
                  placeholder="Briefly explain what you need, for example the service, equipment or training you are asking about."
                  onChange={(event) => update("message", event.target.value)}
                  aria-invalid={errors.message ? true : undefined}
                  aria-describedby={errors.message ? "field-message-error" : undefined}
                  className={`${controlClass} ${errors.message ? "border-red-400" : "border-[#c3d0dd]"} min-h-36 resize-y py-3.5 leading-6`}
                />
                <FieldError id="field-message-error" error={errors.message} />
              </div>
            </div>
          </div>

          <div className="mt-6 flex gap-3 rounded-2xl border border-ocean-200 bg-ocean-50 px-5 py-4">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-ocean-700" aria-hidden="true" />
            <div className="text-sm leading-6">
              <p className="font-semibold text-ocean-800">Keep this first message brief.</p>
              <p className="mt-0.5 text-ink-muted">
                Please don&apos;t include medical records, test results, prescriptions or ID numbers in this public form. We will follow up securely if more information is needed.
              </p>
            </div>
          </div>

          <div className="mt-6">
            <label htmlFor="field-consent" className="flex cursor-pointer items-start gap-3 text-sm leading-6 text-ocean-950">
              <input
                id="field-consent"
                name="consent"
                type="checkbox"
                checked={values.consent === "Yes"}
                onChange={(event) => update("consent", event.target.checked ? "Yes" : "")}
                aria-invalid={errors.consent ? true : undefined}
                aria-describedby={errors.consent ? "field-consent-error" : undefined}
                className="mt-1 h-4 w-4 shrink-0 cursor-pointer accent-ocean-700"
              />
              I agree that {siteConfig.name} may use these details to respond to my enquiry.
            </label>
            <FieldError id="field-consent-error" error={errors.consent} />
          </div>

          <div className="mt-8 flex flex-col-reverse gap-5 border-t border-[#dbe4ee] pt-6 sm:flex-row sm:items-center sm:justify-between">
            <p className="max-w-sm text-xs leading-5 text-ink-muted">
              {siteConfig.contact.responseTime}. Submitting an enquiry does not confirm an appointment or order until our team replies.
            </p>
            <button type="submit" disabled={status.state === "sending"} className="glass-blue-button group inline-flex shrink-0 items-center justify-center gap-2 rounded-full px-7 py-3.5 text-sm font-semibold disabled:cursor-wait disabled:opacity-70">
              {status.state === "sending" ? "Sending…" : "Send enquiry"}
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none" aria-hidden="true" />
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
