"use client";

import Link from "next/link";
import { ArrowLeft, ArrowRight, Check, ChevronDown, Loader2, PenLine, ShieldCheck, Star, X } from "lucide-react";
import { useEffect, useId, useRef, useState, useTransition } from "react";
import { siteConfig } from "@/config/site";
import {
  NAME_STYLE_OPTIONS as nameStyles,
  REVIEW_HIGHLIGHTS as highlights,
  REVIEW_LIMITS,
  REVIEW_SERVICES as services,
  displayName,
  type NameStyle,
} from "@/lib/reviews/reviewOptions";
import { submitReview } from "@/lib/reviews/submitReview";

const ratingWords = ["", "Poor", "Fair", "Good", "Very good", "Excellent"];

const MIN_LENGTH = REVIEW_LIMITS.minBody;
const MAX_LENGTH = REVIEW_LIMITS.maxBody;

function initialsOf(label: string) {
  if (label === "Anonymous") return "A";
  return label.replace(/\./g, " ").split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0].toUpperCase()).join("");
}

const control =
  "block h-12 w-full rounded-xl border border-[#c3d0dd] bg-white px-4 text-sm text-ocean-950 outline-none transition placeholder:text-[#9aa5b1] hover:border-[#9fb3c8] focus:border-ocean-700 focus:ring-4 focus:ring-ocean-100";

type GiveReviewDialogProps = {
  /** Text on the button that opens the dialog. */
  label?: string;
  /** Classes for that button, to match where it is placed. */
  triggerClassName?: string;
};

export function GiveReviewDialog({
  label = "Write a review",
  triggerClassName = "glass-blue-button inline-flex w-fit shrink-0 items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold",
}: GiveReviewDialogProps = {}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [service, setService] = useState("");
  const [picked, setPicked] = useState<string[]>([]);
  const [text, setText] = useState("");
  const [name, setName] = useState("");
  const [nameStyle, setNameStyle] = useState<NameStyle>("short");
  const [consent, setConsent] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState("");
  const [trap, setTrap] = useState("");
  const [sending, startSending] = useTransition();

  const shownName = displayName(name, nameStyle);
  const shownRating = hover || rating;

  const open = () => {
    dialogRef.current?.showModal();
    document.body.style.overflow = "hidden";
  };
  const close = () => dialogRef.current?.close();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const onClose = () => {
      document.body.style.overflow = "";
    };
    dialog.addEventListener("close", onClose);
    return () => dialog.removeEventListener("close", onClose);
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("review") !== "1") return;
    const timer = window.setTimeout(() => {
      if (!dialogRef.current?.open) {
        dialogRef.current?.showModal();
        document.body.style.overflow = "hidden";
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  const reset = () => {
    setStep(1);
    setRating(0);
    setService("");
    setPicked([]);
    setText("");
    setName("");
    setNameStyle("short");
    setConsent(false);
    setErrors({});
    setFormError("");
  };

  const clearError = (key: string) =>
    setErrors((current) => {
      if (!current[key]) return current;
      const next = { ...current };
      delete next[key];
      return next;
    });

  const toggleHighlight = (item: string) =>
    setPicked((current) => (current.includes(item) ? current.filter((value) => value !== item) : [...current, item]));

  const goToDetails = () => {
    const found: Record<string, string> = {};
    if (!rating) found.rating = "Choose a star rating.";
    if (!service) found.service = "Choose the service you used.";
    setErrors(found);
    if (Object.keys(found).length === 0) setStep(2);
  };

  const submit = () => {
    const found: Record<string, string> = {};
    if (text.trim().length < MIN_LENGTH) found.text = `Write at least ${MIN_LENGTH} characters.`;
    if (nameStyle !== "anonymous" && !name.trim()) found.name = "Add your name, or choose to stay anonymous.";
    if (!consent) found.consent = "Please confirm so we can publish your review.";
    setErrors(found);
    setFormError("");
    if (Object.keys(found).length > 0) return;

    startSending(async () => {
      const result = await submitReview({ rating, service, highlights: picked, body: text, name, nameStyle, consent, website: trap });
      if (result.ok) {
        setStep(3);
        return;
      }
      setErrors(result.errors ?? {});
      setFormError(result.message);
    });
  };

  return (
    <>
      <button
        type="button"
        onClick={open}
        aria-haspopup="dialog"
        className={triggerClassName}
      >
        <PenLine className="h-4 w-4" aria-hidden="true" />
        {label}
      </button>

      <dialog
        ref={dialogRef}
        aria-labelledby={titleId}
        onClick={(event) => {
          if (event.target === event.currentTarget) close();
        }}
        className="m-auto max-h-[calc(100dvh-24px)] w-[min(980px,calc(100%-24px))] overflow-hidden rounded-[28px] border border-[#c3d0dd] bg-white p-0 text-ocean-950 shadow-[0_40px_120px_rgba(15,47,74,0.35)] opacity-100 transition-[opacity,translate] duration-300 backdrop:bg-[#0b2236]/55 backdrop:backdrop-blur-sm starting:open:translate-y-4 starting:open:opacity-0 motion-reduce:transition-none"
      >
        <div className="grid max-h-[calc(100dvh-24px)] overflow-y-auto md:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)]">
          {/* Live preview of the review as it will appear on the site. */}
          <aside className="relative isolate hidden overflow-hidden bg-[#143b5b] p-8 text-white md:flex md:flex-col">
            <div className="absolute -left-20 -top-20 -z-10 h-72 w-72 rounded-full bg-[#2d7fd8]/45 blur-3xl" aria-hidden="true" />
            <div className="absolute -bottom-24 -right-16 -z-10 h-64 w-64 rounded-full bg-[#4d9be8]/25 blur-3xl" aria-hidden="true" />
            <p className="text-sm text-white/70">Live preview</p>
            <p className="mt-1 text-2xl font-semibold leading-snug">
              How your review <span className="font-display font-normal italic text-[#b6d9ff]">will look</span>
            </p>

            <figure className="mt-8 rounded-2xl bg-white p-6 text-ocean-950 shadow-[0_24px_60px_rgba(0,0,0,0.25)]" aria-hidden="true">
              <div className="flex items-center justify-between gap-3">
                <span className="inline-flex gap-0.5 text-ocean-700">
                  {Array.from({ length: 5 }, (_, index) => (
                    <Star key={index} className={`h-4 w-4 transition-colors ${index < shownRating ? "fill-ocean-700" : "fill-transparent text-ocean-200"}`} />
                  ))}
                </span>
                {service ? <span className="truncate rounded-full bg-ocean-50 px-2.5 py-1 text-xs font-semibold text-ocean-800">{service}</span> : null}
              </div>
              <blockquote className="mt-4 min-h-24 text-sm leading-6 text-ocean-900">
                {text.trim() ? <>&ldquo;{text.trim()}&rdquo;</> : <span className="text-[#9aa5b1]">Your words will appear here as you type.</span>}
              </blockquote>
              {picked.length ? (
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {picked.map((item) => (
                    <span key={item} className="rounded-full border border-ocean-200 px-2.5 py-0.5 text-xs text-ocean-800">
                      {item}
                    </span>
                  ))}
                </div>
              ) : null}
              <figcaption className="mt-5 flex items-center gap-3 border-t border-ocean-100 pt-4">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-ocean-100 text-sm font-semibold text-ocean-800 ring-1 ring-ocean-200">
                  {initialsOf(shownName)}
                </span>
                <span>
                  <span className="block text-sm font-semibold">{shownName}</span>
                  <span className="block text-sm text-ink-muted">Review on {siteConfig.name}</span>
                </span>
              </figcaption>
            </figure>

            <p className="mt-auto flex gap-3 pt-8 text-sm leading-6 text-white/70">
              <ShieldCheck className="mt-0.5 h-[18px] w-[18px] shrink-0 text-[#70b4f2]" aria-hidden="true" />
              Reviews are checked before they are published. We remove anything that could identify a patient&apos;s health details.
            </p>
          </aside>

          <div className="flex flex-col p-6 sm:p-8">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 id={titleId} className="text-2xl font-semibold tracking-tight">
                  {step === 3 ? "Thank you" : "Share your experience"}
                </h2>
                {step < 3 ? (
                  <ol className="mt-3 flex items-center gap-2 text-xs font-semibold text-ink-muted" aria-label={`Step ${step} of 2`}>
                    {["Rating", "Your review"].map((label, index) => (
                      <li key={label} className="flex items-center gap-2">
                        <span className={`flex h-6 w-6 items-center justify-center rounded-full ${step > index ? "bg-ocean-700 text-white" : "bg-ocean-100 text-ocean-800"}`}>
                          {step > index + 1 ? <Check className="h-3.5 w-3.5" strokeWidth={3} /> : index + 1}
                        </span>
                        <span className={step === index + 1 ? "text-ocean-950" : undefined}>{label}</span>
                        {index === 0 ? <span className="h-px w-8 bg-[#c3d0dd]" aria-hidden="true" /> : null}
                      </li>
                    ))}
                  </ol>
                ) : null}
              </div>
              <button
                type="button"
                onClick={close}
                aria-label="Close review window"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#c3d0dd] text-ocean-800 transition hover:bg-ocean-50"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            {step === 1 ? (
              <div className="mt-8 flex flex-1 flex-col">
                <fieldset>
                  <legend className="text-sm font-semibold">
                    How was your experience? <span className="text-red-500" aria-hidden="true">*</span>
                  </legend>
                  <div className="mt-4 flex flex-wrap items-center gap-4">
                    <div className="flex gap-1.5" onMouseLeave={() => setHover(0)}>
                      {[1, 2, 3, 4, 5].map((value) => (
                        <label
                          key={value}
                          onMouseEnter={() => setHover(value)}
                          className="cursor-pointer rounded-xl p-1 transition-transform hover:scale-110 has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-ocean-200 motion-reduce:transition-none"
                        >
                          <input
                            type="radio"
                            name="rating"
                            value={value}
                            checked={rating === value}
                            onChange={() => {
                              setRating(value);
                              clearError("rating");
                            }}
                            className="sr-only"
                            aria-label={`${value} star${value > 1 ? "s" : ""}, ${ratingWords[value]}`}
                          />
                          <Star
                            className={`h-10 w-10 transition-colors sm:h-11 sm:w-11 ${value <= shownRating ? "fill-ocean-700 text-ocean-700" : "fill-transparent text-[#c3d0dd]"}`}
                            strokeWidth={1.5}
                            aria-hidden="true"
                          />
                        </label>
                      ))}
                    </div>
                    <span className="min-w-24 font-display text-2xl italic text-ocean-700" aria-live="polite">
                      {ratingWords[shownRating]}
                    </span>
                  </div>
                  {errors.rating ? <p className="mt-2 text-sm text-red-600">{errors.rating}</p> : null}
                </fieldset>

                {rating > 0 && rating <= 2 ? (
                  <div className="mt-6 rounded-2xl border border-ocean-200 bg-ocean-50 p-4 text-sm leading-6">
                    <p className="font-semibold text-ocean-800">We&apos;re sorry it wasn&apos;t better.</p>
                    <p className="mt-1 text-ink-muted">
                      You can still leave a review. If something went wrong, you can also{" "}
                      <Link href="/contact?topic=feedback#enquiry" onClick={close} className="font-semibold text-ocean-700 underline underline-offset-4">
                        tell us privately
                      </Link>{" "}
                      so we can put it right.
                    </p>
                  </div>
                ) : null}

                <div className="mt-8">
                  <label htmlFor="review-service" className="mb-2 block text-sm font-semibold">
                    Which service did you use? <span className="text-red-500" aria-hidden="true">*</span>
                  </label>
                  <div className="relative">
                    <select
                      id="review-service"
                      value={service}
                      onChange={(event) => {
                        setService(event.target.value);
                        clearError("service");
                      }}
                      aria-invalid={errors.service ? true : undefined}
                      className={`${control} cursor-pointer appearance-none pr-11 ${service ? "" : "text-[#7b8794]"} ${errors.service ? "border-red-400" : ""}`}
                    >
                      <option value="">Select a service</option>
                      {services.map((item) => (
                        <option key={item} value={item} className="text-ocean-950">
                          {item}
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2" aria-hidden="true" />
                  </div>
                  {errors.service ? <p className="mt-1.5 text-sm text-red-600">{errors.service}</p> : null}
                </div>

                <fieldset className="mt-8">
                  <legend className="text-sm font-semibold">
                    What stood out? <span className="font-normal text-ink-muted">(optional)</span>
                  </legend>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {highlights.map((item) => {
                      const on = picked.includes(item);
                      return (
                        <button
                          key={item}
                          type="button"
                          aria-pressed={on}
                          onClick={() => toggleHighlight(item)}
                          className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-sm transition ${
                            on ? "border-ocean-700 bg-ocean-700 font-semibold text-white" : "border-[#c3d0dd] bg-white text-ocean-950 hover:border-ocean-300"
                          }`}
                        >
                          {on ? <Check className="h-3.5 w-3.5" strokeWidth={3} aria-hidden="true" /> : null}
                          {item}
                        </button>
                      );
                    })}
                  </div>
                </fieldset>

                <div className="mt-auto flex justify-end border-t border-[#dbe4ee] pt-6 sm:mt-10">
                  <button type="button" onClick={goToDetails} className="glass-blue-button inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold">
                    Continue
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            ) : null}

            {step === 2 ? (
              <div className="relative mt-8 flex flex-1 flex-col">
                <div>
                  <div className="mb-2 flex items-end justify-between gap-3">
                    <label htmlFor="review-text" className="text-sm font-semibold">
                      Your review <span className="text-red-500" aria-hidden="true">*</span>
                    </label>
                    <span className={`text-xs ${text.length > MAX_LENGTH - 50 ? "text-ocean-800" : "text-ink-muted"}`}>
                      {text.length}/{MAX_LENGTH}
                    </span>
                  </div>
                  <textarea
                    id="review-text"
                    rows={5}
                    maxLength={MAX_LENGTH}
                    value={text}
                    onChange={(event) => {
                      setText(event.target.value);
                      clearError("text");
                    }}
                    placeholder="What was your experience like? What helped most?"
                    aria-invalid={errors.text ? true : undefined}
                    aria-describedby="review-text-note"
                    className={`${control} h-auto min-h-36 resize-y py-3.5 leading-6 ${errors.text ? "border-red-400" : ""}`}
                  />
                  {errors.text ? <p className="mt-1.5 text-sm text-red-600">{errors.text}</p> : null}
                  <p id="review-text-note" className="mt-2 flex gap-2 text-sm text-ink-muted">
                    <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-ocean-700" aria-hidden="true" />
                    Please don&apos;t include diagnoses, test results or other medical details.
                  </p>
                </div>

                <div className="mt-6 grid gap-5 sm:grid-cols-2">
                  <div>
                    <label htmlFor="review-name" className="mb-2 block text-sm font-semibold">
                      Your name {nameStyle === "anonymous" ? <span className="font-normal text-ink-muted">(optional)</span> : <span className="text-red-500" aria-hidden="true">*</span>}
                    </label>
                    <input
                      id="review-name"
                      value={name}
                      autoComplete="name"
                      onChange={(event) => {
                        setName(event.target.value);
                        clearError("name");
                      }}
                      placeholder="Full name"
                      aria-invalid={errors.name ? true : undefined}
                      className={`${control} ${errors.name ? "border-red-400" : ""}`}
                    />
                    {errors.name ? <p className="mt-1.5 text-sm text-red-600">{errors.name}</p> : null}
                  </div>
                  <div>
                    <label htmlFor="review-name-style" className="mb-2 block text-sm font-semibold">
                      Show my name as
                    </label>
                    <div className="relative">
                      <select
                        id="review-name-style"
                        value={nameStyle}
                        onChange={(event) => {
                          setNameStyle(event.target.value as NameStyle);
                          clearError("name");
                        }}
                        className={`${control} cursor-pointer appearance-none pr-11`}
                      >
                        {nameStyles.map((option) => (
                          <option key={option.value} value={option.value}>
                            {option.label}
                          </option>
                        ))}
                      </select>
                      <ChevronDown className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2" aria-hidden="true" />
                    </div>
                    <p className="mt-1.5 text-sm text-ink-muted">
                      Shown as <span className="font-semibold text-ocean-950">{shownName}</span>
                    </p>
                  </div>
                </div>

                <label className="mt-6 flex cursor-pointer items-start gap-3 text-sm leading-6">
                  <input
                    type="checkbox"
                    checked={consent}
                    onChange={(event) => {
                      setConsent(event.target.checked);
                      clearError("consent");
                    }}
                    aria-invalid={errors.consent ? true : undefined}
                    className="mt-1 h-4 w-4 shrink-0 cursor-pointer accent-ocean-700"
                  />
                  I agree that {siteConfig.name} may publish this review on its website after checking it.
                </label>
                {errors.consent ? <p className="mt-1.5 text-sm text-red-600">{errors.consent}</p> : null}

                {/* Hidden from people; bots that fill it are ignored by the server. */}
                <div className="absolute -left-[9999px] h-px w-px overflow-hidden" aria-hidden="true">
                  <label htmlFor="review-website">Website</label>
                  <input id="review-website" tabIndex={-1} autoComplete="off" value={trap} onChange={(event) => setTrap(event.target.value)} />
                </div>

                {formError ? (
                  <p role="alert" className="mt-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
                    {formError}
                  </p>
                ) : null}

                <div className="mt-auto flex items-center justify-between gap-3 border-t border-[#dbe4ee] pt-6 sm:mt-10">
                  <button type="button" onClick={() => setStep(1)} disabled={sending} className="inline-flex items-center gap-2 rounded-full px-4 py-3 text-sm font-semibold text-ocean-700 hover:text-ocean-950 disabled:opacity-50">
                    <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                    Back
                  </button>
                  <button
                    type="button"
                    onClick={submit}
                    disabled={sending}
                    aria-busy={sending}
                    className="glass-blue-button inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold disabled:cursor-wait disabled:opacity-80"
                  >
                    {sending ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin motion-reduce:animate-none" aria-hidden="true" />
                        Sending…
                      </>
                    ) : (
                      <>
                        Send review
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </>
                    )}
                  </button>
                </div>
              </div>
            ) : null}

            {step === 3 ? (
              <div className="mt-8 flex flex-1 flex-col" role="status">
                <div className="flex flex-col items-center rounded-[24px] bg-ocean-50 px-6 py-10 text-center">
                  <span className="relative flex h-16 w-16 items-center justify-center rounded-full bg-ocean-700 text-white shadow-[0_12px_30px_rgba(45,127,216,0.35)]" aria-hidden="true">
                    <span className="absolute inset-0 animate-ping rounded-full bg-ocean-500/30 [animation-iteration-count:2] motion-reduce:hidden" />
                    <Check className="relative h-8 w-8" strokeWidth={3} />
                  </span>
                  <p className="mt-6 text-xl font-semibold">
                    Sent to our <span className="font-display font-normal italic text-ocean-700">team</span>
                  </p>
                  <p className="mt-2 max-w-sm text-sm leading-6 text-ink-muted">
                    Thank you for your {ratingWords[rating].toLowerCase()} review. Our team will check it and publish it on the website shortly.
                  </p>
                </div>
                <div className="mt-auto flex justify-end border-t border-[#dbe4ee] pt-6 sm:mt-10">
                  <button
                    type="button"
                    onClick={() => {
                      close();
                      reset();
                    }}
                    className="glass-blue-button inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold"
                  >
                    Done
                  </button>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </dialog>
    </>
  );
}
