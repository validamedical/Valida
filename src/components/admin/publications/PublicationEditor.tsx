"use client";

import { useCallback, useEffect, useRef, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, CalendarClock, Eye, Globe2, PencilLine, Plus, Send, Trash2, X } from "lucide-react";
import { CoverImagePicker } from "@/components/admin/publications/CoverImagePicker";
import { RichTextEditor } from "@/components/admin/publications/RichTextEditor";
import { PublicationArticleView } from "@/components/publications/PublicationArticleView";
import { deletePublication, savePublication, type PublicationInput, type SaveIntent, type SaveResult } from "@/lib/publications/actions";
import { cleanDoc, docText, readMinutes, type DocNode } from "@/lib/publications/content";
import type { PublicationArticle, PublicationPerson } from "@/lib/publications/publicationData";
import {
  formatDate,
  formatDateTime,
  LIMITS,
  PUBLICATION_CTAS,
  PUBLICATION_TOPICS,
  publicationState,
  slugify,
  STATE_LABEL,
  type PublicationFaq,
  type PublicationStatus,
} from "@/lib/publications/options";

export type EditorPerson = { id: string; name: string; title: string | null; role: string; avatarUrl: string | null };

export type EditorInitial = {
  title: string;
  summary: string;
  slug: string;
  topic: string;
  tags: string[];
  body: DocNode;
  faqs: PublicationFaq[];
  coverPath: string | null;
  coverUrl: string | null;
  coverAlt: string;
  cta: string;
  featured: boolean;
  reviewedAt: string | null;
  authorId: string | null;
  reviewerId: string | null;
  status: PublicationStatus;
  publishedAt: string | null;
  updatedAt: string;
};

type Form = Omit<EditorInitial, "body" | "status" | "publishedAt" | "updatedAt" | "tags"> & { tagsText: string };

const field = "mt-1.5 w-full rounded-xl border border-[#c3d0dd] bg-white px-3.5 text-[15px] text-ocean-950 outline-none transition focus:border-ocean-700 focus:ring-4 focus:ring-ocean-100 aria-[invalid=true]:border-red-400";
const card = "rounded-[20px] border border-[#dbe7f1] bg-white p-5 shadow-[0_10px_30px_rgba(15,47,74,0.04)]";
const label = "text-sm font-semibold text-ocean-950";
const hint = "mt-1.5 text-xs leading-5 text-ink-muted";

const STATE_TONE = {
  draft: "bg-[#eef2f6] text-[#475467] ring-[#d0d8e2]",
  scheduled: "bg-[#fff6e6] text-[#a15c07] ring-[#f6d8a8]",
  published: "bg-[#e8f7ef] text-[#157347] ring-[#bfe5cf]",
  archived: "bg-[#f2f0f7] text-[#5b5675] ring-[#dcd7ea]",
} as const;

/** A date-time-local value for tomorrow at 08:00 in the browser's time zone. */
function tomorrowMorning() {
  const date = new Date(Date.now() + 86_400_000);
  date.setHours(8, 0, 0, 0);
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function FieldError({ id, text }: { id: string; text?: string }) {
  return text ? (
    <p id={id} className="mt-1.5 text-sm text-red-700">
      {text}
    </p>
  ) : null;
}

export function PublicationEditor({ id, initial, people, canDelete, siteHost }: { id: string; initial: EditorInitial; people: EditorPerson[]; canDelete: boolean; siteHost: string }) {
  const router = useRouter();
  const [form, setForm] = useState<Form>(() => ({
    title: initial.title === "Untitled publication" ? "" : initial.title,
    summary: initial.summary,
    slug: initial.slug,
    topic: initial.topic,
    tagsText: initial.tags.join(", "),
    faqs: initial.faqs,
    coverPath: initial.coverPath,
    coverUrl: initial.coverUrl,
    coverAlt: initial.coverAlt,
    cta: initial.cta,
    featured: initial.featured,
    reviewedAt: initial.reviewedAt,
    authorId: initial.authorId,
    reviewerId: initial.reviewerId,
  }));
  const [saved, setSaved] = useState({ status: initial.status, publishedAt: initial.publishedAt, updatedAt: initial.updatedAt });
  const [slugTouched, setSlugTouched] = useState(() => !initial.slug.startsWith("untitled-") || initial.publishedAt !== null);
  const [dirty, setDirty] = useState(false);
  const [result, setResult] = useState<SaveResult | null>(null);
  const [scheduleOpen, setScheduleOpen] = useState(false);
  const [scheduleAt, setScheduleAt] = useState(tomorrowMorning);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [pending, startTransition] = useTransition();
  const bodyRef = useRef<DocNode>(initial.body);
  // In-page preview of the current (possibly unsaved) content; the editor stays mounted underneath.
  const [preview, setPreview] = useState<{ doc: DocNode; at: string; scrollY: number } | null>(null);

  const state = publicationState(saved.status, saved.publishedAt);
  const errors = result?.ok ? {} : (result?.errors ?? {});

  const set = <K extends keyof Form>(key: K, value: Form[K]) => {
    setForm((current) => {
      const next = { ...current, [key]: value };
      if (key === "title" && !slugTouched) next.slug = slugify(String(value)) || current.slug;
      return next;
    });
    setDirty(true);
  };

  const onBodyChange = useCallback((doc: DocNode) => {
    bodyRef.current = doc;
    setDirty(true);
  }, []);

  const submit = useCallback(
    (intent: SaveIntent) => {
      startTransition(async () => {
        const input: PublicationInput = {
          title: form.title,
          summary: form.summary,
          slug: form.slug,
          topic: form.topic,
          tags: form.tagsText.split(",").map((tag) => tag.trim()).filter(Boolean),
          // Plain JSON: the editor builds some objects without a prototype, which server actions refuse.
          body: JSON.parse(JSON.stringify(bodyRef.current)),
          faqs: form.faqs,
          coverPath: form.coverPath,
          coverAlt: form.coverAlt,
          cta: form.cta,
          featured: form.featured,
          reviewedAt: form.reviewedAt,
          authorId: form.authorId,
          reviewerId: form.reviewerId,
        };
        const outcome = await savePublication(id, { ...input, title: input.title.trim() || "Untitled publication" }, intent, {
          scheduleAt: intent === "schedule" ? new Date(scheduleAt).toISOString() : null,
          expectedUpdatedAt: saved.updatedAt,
        });
        setResult(outcome);
        if (outcome.ok) {
          setSaved({ status: outcome.status!, publishedAt: outcome.publishedAt ?? null, updatedAt: outcome.updatedAt! });
          if (outcome.reviewedAt !== undefined) setForm((current) => ({ ...current, reviewedAt: outcome.reviewedAt ?? null }));
          if (outcome.publishedAt) setSlugTouched(true);
          setDirty(false);
          setScheduleOpen(false);
          router.refresh();
        }
      });
    },
    [form, id, router, saved.updatedAt, scheduleAt],
  );

  // Ctrl/Cmd+S saves; leaving with unsaved changes asks first.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "s") {
        event.preventDefault();
        if (!pending) submit("save");
      }
    };
    const onLeave = (event: BeforeUnloadEvent) => {
      if (dirty) event.preventDefault();
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("beforeunload", onLeave);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("beforeunload", onLeave);
    };
  }, [dirty, pending, submit]);

  // Escape leaves the preview.
  useEffect(() => {
    if (!preview) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setPreview(null);
        requestAnimationFrame(() => window.scrollTo({ top: preview.scrollY }));
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [preview]);

  const remove = () =>
    startTransition(async () => {
      setDirty(false);
      const outcome = await deletePublication(id);
      if (outcome && !outcome.ok) setResult({ ok: false, message: outcome.message });
    });

  const updateFaq = (index: number, key: keyof PublicationFaq, value: string) =>
    set(
      "faqs",
      form.faqs.map((faq, position) => (position === index ? { ...faq, [key]: value } : faq)),
    );

  const openPreview = () => {
    setPreview({ doc: cleanDoc(JSON.parse(JSON.stringify(bodyRef.current))), at: new Date().toISOString(), scrollY: window.scrollY });
    window.scrollTo({ top: 0 });
  };
  const closePreview = () => {
    const scrollY = preview?.scrollY ?? 0;
    setPreview(null);
    requestAnimationFrame(() => window.scrollTo({ top: scrollY }));
  };

  const reviewer = people.find((person) => person.id === form.reviewerId);
  const pageUrl = `${siteHost}/publications/${form.slug}`;
  const displayTitle = form.title.trim() || "Untitled publication";
  const live = state === "published";

  const primary = (intent: SaveIntent, text: string, icon?: React.ReactNode) => (
    <button type="button" disabled={pending} onClick={() => submit(intent)} className="glass-blue-button inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold disabled:cursor-wait disabled:opacity-70">
      {icon}
      {pending ? "Saving..." : text}
    </button>
  );
  const secondary = (intent: SaveIntent, text: string, tone = "text-ocean-800 border-[#c3d0dd] hover:border-ocean-700") => (
    <button type="button" disabled={pending} onClick={() => submit(intent)} className={`inline-flex items-center justify-center rounded-full border bg-white px-4 py-2 text-sm font-semibold transition disabled:opacity-60 ${tone}`}>
      {text}
    </button>
  );

  const person = (personId: string | null): PublicationPerson | null => {
    const match = people.find((item) => item.id === personId);
    return match ? { name: match.name, title: match.title, avatarUrl: match.avatarUrl } : null;
  };
  const previewArticle: PublicationArticle | null = preview
    ? {
        id,
        slug: form.slug,
        title: displayTitle,
        summary: form.summary.trim(),
        topic: form.topic,
        coverUrl: form.coverUrl,
        coverAlt: form.coverAlt,
        publishedAt: saved.publishedAt ?? preview.at,
        readMinutes: readMinutes(docText(preview.doc)),
        featured: form.featured,
        body: preview.doc,
        faqs: form.faqs.filter((faq) => faq.question.trim() && faq.answer.trim()),
        cta: form.cta,
        tags: form.tagsText.split(",").map((tag) => tag.trim()).filter(Boolean),
        author: person(form.authorId),
        reviewer: person(form.reviewerId),
        reviewedAt: form.reviewedAt,
        updatedAt: preview.at,
      }
    : null;

  return (
    <>
      {previewArticle ? (
        // Bleeds out of the admin page padding so the preview fills the width like the real page.
        <div className="-mx-4 -my-6 sm:-mx-8 sm:-my-9 lg:-mx-10 [&_aside_.sticky]:top-24" data-publication-preview>
          <div className="sticky top-[65px] z-30 flex flex-wrap items-center justify-between gap-3 border-b border-[#f6d8a8] bg-[#fff6e6] px-4 py-3 text-sm text-[#7a4505] sm:px-8 lg:top-0">
            <p className="inline-flex flex-wrap items-center gap-x-2 gap-y-0.5">
              <span className="inline-flex items-center gap-2 font-semibold">
                <Eye className="h-4 w-4" aria-hidden="true" />
                Preview · {STATE_LABEL[state]}
              </span>
              <span>{dirty ? "Includes your unsaved changes." : "As visitors will see it."}</span>
            </p>
            <button type="button" onClick={closePreview} autoFocus className="glass-blue-button inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold">
              <PencilLine className="h-4 w-4" aria-hidden="true" />
              Back to editing
            </button>
          </div>
          <div className="bg-white">
            <PublicationArticleView article={previewArticle} related={[]} url={pageUrl} />
          </div>
        </div>
      ) : null}

    <div data-publication-editor hidden={Boolean(previewArticle)}>
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <Link href="/admin/publications" className="inline-flex items-center gap-1.5 text-sm font-semibold text-ocean-800 hover:text-ocean-950">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            All publications
          </Link>
          <div className="mt-2 flex flex-wrap items-center gap-2.5">
            <h1 className="min-w-0 truncate text-2xl font-semibold tracking-tight text-ocean-950">{displayTitle}</h1>
            <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ${STATE_TONE[state]}`} data-publication-state={state}>
              {STATE_LABEL[state]}
            </span>
          </div>
          <p className="mt-1 text-sm text-ink-muted">
            {state === "scheduled" && saved.publishedAt
              ? `Goes live ${formatDateTime(saved.publishedAt)}.`
              : state === "published" && saved.publishedAt
                ? `Live since ${formatDate(saved.publishedAt)}. Saving updates the live article.`
                : state === "archived"
                  ? "Hidden from the website."
                  : "Only admins can see drafts."}
            {dirty ? <span className="ml-1.5 font-semibold text-[#a15c07]">Unsaved changes.</span> : null}
          </p>
        </div>
        <div className="flex shrink-0 flex-wrap gap-2">
          <button type="button" onClick={openPreview} className="inline-flex items-center gap-2 rounded-full border border-[#c3d0dd] bg-white px-4 py-2.5 text-sm font-semibold text-ocean-800 hover:border-ocean-700">
            <Eye className="h-4 w-4" aria-hidden="true" />
            Preview
          </button>
          {live && saved.publishedAt ? (
            <Link href={`/publications/${form.slug}`} target="_blank" className="inline-flex items-center gap-2 rounded-full border border-[#c3d0dd] bg-white px-4 py-2.5 text-sm font-semibold text-ocean-800 hover:border-ocean-700">
              <Globe2 className="h-4 w-4" aria-hidden="true" />
              View live
            </Link>
          ) : null}
          {primary("save", live ? "Update live article" : "Save")}
        </div>
      </div>

      {result?.message ? (
        <p role={result.ok ? "status" : "alert"} className={`mt-4 rounded-xl border px-4 py-3 text-sm ${result.ok ? "border-emerald-200 bg-emerald-50 text-emerald-800" : "border-red-200 bg-red-50 text-red-700"}`} data-save-message>
          {result.message}
        </p>
      ) : null}

      <div className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
        {/* Writing */}
        <div className="min-w-0 space-y-5">
          <div className={card}>
            <label htmlFor="pub-title" className={label}>
              Title
            </label>
            <textarea
              id="pub-title"
              rows={2}
              value={form.title}
              maxLength={LIMITS.title}
              onChange={(event) => set("title", event.target.value.replace(/\n/g, " "))}
              placeholder="Signs of sleep apnoea you shouldn't ignore"
              aria-invalid={Boolean(errors.title)}
              aria-describedby="pub-title-error"
              className={`${field} resize-none py-3 text-xl font-semibold leading-snug sm:text-2xl`}
            />
            <FieldError id="pub-title-error" text={errors.title} />

            <label htmlFor="pub-summary" className={`${label} mt-5 block`}>
              Summary
            </label>
            <textarea
              id="pub-summary"
              rows={3}
              value={form.summary}
              maxLength={LIMITS.summary}
              onChange={(event) => set("summary", event.target.value.replace(/\n/g, " "))}
              placeholder="Two sentences that tell readers what they'll learn."
              aria-invalid={Boolean(errors.summary)}
              aria-describedby="pub-summary-hint pub-summary-error"
              className={`${field} resize-y py-3 leading-6`}
            />
            <p id="pub-summary-hint" className={hint}>
              Shown under the title, on cards and in Google results. {form.summary.length}/{LIMITS.summary}
            </p>
            <FieldError id="pub-summary-error" text={errors.summary} />
          </div>

          <div className={card}>
            <p className={label}>Cover image</p>
            <div className="mt-3">
              <CoverImagePicker
                publicationId={id}
                url={form.coverUrl}
                onChange={(value) => {
                  setForm((current) => ({ ...current, coverPath: value?.path ?? null, coverUrl: value?.url ?? null }));
                  setDirty(true);
                }}
              />
            </div>
            {form.coverUrl ? (
              <>
                <label htmlFor="pub-cover-alt" className={`${label} mt-4 block`}>
                  Describe the cover image
                </label>
                <input
                  id="pub-cover-alt"
                  value={form.coverAlt}
                  maxLength={LIMITS.coverAlt}
                  onChange={(event) => set("coverAlt", event.target.value)}
                  placeholder="An older man using an oxygen concentrator at home"
                  aria-invalid={Boolean(errors.coverAlt)}
                  aria-describedby="pub-cover-alt-error"
                  className={`${field} h-11`}
                />
                <FieldError id="pub-cover-alt-error" text={errors.coverAlt} />
              </>
            ) : null}
          </div>

          <div>
            <div className="mb-2 flex items-end justify-between gap-3">
              <p id="pub-body-label" className={label}>
                Article
              </p>
              <p className="text-xs text-ink-muted">Pasting from Word or Google Docs keeps headings, lists and bold text.</p>
            </div>
            <RichTextEditor publicationId={id} initial={initial.body} onChange={onBodyChange} invalid={Boolean(errors.body)} describedBy="pub-body-error" />
            <FieldError id="pub-body-error" text={errors.body} />
          </div>

          <div className={card}>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className={label}>Frequently asked questions</p>
                <p className={hint}>Optional. Shown as open-and-close questions near the end, and can appear in Google results.</p>
              </div>
              <button
                type="button"
                disabled={form.faqs.length >= LIMITS.faqs}
                onClick={() => set("faqs", [...form.faqs, { question: "", answer: "" }])}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#c3d0dd] bg-white px-4 py-2 text-sm font-semibold text-ocean-800 hover:border-ocean-700 disabled:opacity-50"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                Add a question
              </button>
            </div>
            {form.faqs.length ? (
              <ol className="mt-4 space-y-3">
                {form.faqs.map((faq, index) => (
                  <li key={index} className="rounded-2xl border border-[#dbe4ee] bg-[#f9fbfd] p-4">
                    <div className="flex items-center justify-between gap-2">
                      <label htmlFor={`pub-faq-q-${index}`} className="text-sm font-semibold text-ocean-950">
                        Question {index + 1}
                      </label>
                      <button type="button" onClick={() => set("faqs", form.faqs.filter((_, position) => position !== index))} aria-label={`Remove question ${index + 1}`} className="rounded-lg p-1.5 text-ink-muted hover:bg-white hover:text-red-700">
                        <X className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                    <input id={`pub-faq-q-${index}`} value={faq.question} maxLength={LIMITS.question} onChange={(event) => updateFaq(index, "question", event.target.value)} placeholder="Can I travel with my CPAP machine?" className={`${field} h-11`} />
                    <label htmlFor={`pub-faq-a-${index}`} className="mt-3 block text-sm font-semibold text-ocean-950">
                      Answer
                    </label>
                    <textarea id={`pub-faq-a-${index}`} rows={3} value={faq.answer} maxLength={LIMITS.answer} onChange={(event) => updateFaq(index, "answer", event.target.value)} className={`${field} resize-y py-2.5 leading-6`} />
                  </li>
                ))}
              </ol>
            ) : null}
            <FieldError id="pub-faqs-error" text={errors.faqs} />
          </div>
        </div>

        {/* Settings */}
        <aside className="min-w-0 space-y-5" aria-label="Publication settings">
          <section className={card} aria-labelledby="pub-publishing">
            <h2 id="pub-publishing" className="text-base font-semibold text-ocean-950">
              Publishing
            </h2>
            {state === "draft" || state === "archived" ? (
              <>
                <p className={hint}>{state === "draft" ? "Publish now, or choose when it should appear." : "Publish it again, or move it back to drafts."}</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {primary("publish", state === "archived" ? "Publish again" : "Publish now", <Send className="h-4 w-4" aria-hidden="true" />)}
                  {state === "draft" ? (
                    <button type="button" onClick={() => setScheduleOpen((open) => !open)} aria-expanded={scheduleOpen} className="inline-flex items-center gap-2 rounded-full border border-[#c3d0dd] bg-white px-4 py-2 text-sm font-semibold text-ocean-800 hover:border-ocean-700">
                      <CalendarClock className="h-4 w-4" aria-hidden="true" />
                      Schedule
                    </button>
                  ) : (
                    secondary("unpublish", "Move to drafts")
                  )}
                </div>
              </>
            ) : state === "scheduled" ? (
              <>
                <p className={hint}>Scheduled for {saved.publishedAt ? formatDateTime(saved.publishedAt) : "later"}. Changes you save before then go live with it.</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {primary("publish", "Publish now", <Send className="h-4 w-4" aria-hidden="true" />)}
                  <button type="button" onClick={() => setScheduleOpen((open) => !open)} aria-expanded={scheduleOpen} className="inline-flex items-center gap-2 rounded-full border border-[#c3d0dd] bg-white px-4 py-2 text-sm font-semibold text-ocean-800 hover:border-ocean-700">
                    <CalendarClock className="h-4 w-4" aria-hidden="true" />
                    Change time
                  </button>
                  {secondary("unpublish", "Cancel schedule")}
                </div>
              </>
            ) : (
              <>
                <p className={hint}>Live on the website. Unpublish to make it a draft again, or archive it to hide it but keep it.</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {secondary("unpublish", "Unpublish")}
                  {secondary("archive", "Archive")}
                </div>
              </>
            )}

            {scheduleOpen ? (
              <div className="mt-4 rounded-2xl border border-ocean-200 bg-ocean-50/60 p-4">
                <label htmlFor="pub-schedule" className={label}>
                  Go live on
                </label>
                <input id="pub-schedule" type="datetime-local" value={scheduleAt} onChange={(event) => setScheduleAt(event.target.value)} aria-invalid={Boolean(errors.schedule)} aria-describedby="pub-schedule-error" className={`${field} h-11`} />
                <FieldError id="pub-schedule-error" text={errors.schedule} />
                <div className="mt-3">{primary("schedule", "Schedule", <CalendarClock className="h-4 w-4" aria-hidden="true" />)}</div>
              </div>
            ) : null}
          </section>

          <section className={card} aria-labelledby="pub-details">
            <h2 id="pub-details" className="text-base font-semibold text-ocean-950">
              Topic and next step
            </h2>
            <label htmlFor="pub-topic" className={`${label} mt-4 block`}>
              Topic
            </label>
            <select id="pub-topic" value={form.topic} onChange={(event) => set("topic", event.target.value)} className={`${field} h-11`}>
              {PUBLICATION_TOPICS.map((topic) => (
                <option key={topic.id} value={topic.id}>
                  {topic.label}
                </option>
              ))}
            </select>

            <label htmlFor="pub-tags" className={`${label} mt-4 block`}>
              Tags <span className="font-normal text-ink-muted">(optional)</span>
            </label>
            <input id="pub-tags" value={form.tagsText} onChange={(event) => set("tagsText", event.target.value)} placeholder="CPAP, snoring, travel" aria-describedby="pub-tags-hint" className={`${field} h-11`} />
            <p id="pub-tags-hint" className={hint}>
              Separate with commas. Up to {LIMITS.tags}.
            </p>

            <label htmlFor="pub-cta" className={`${label} mt-4 block`}>
              Next step at the end
            </label>
            <select id="pub-cta" value={form.cta} onChange={(event) => set("cta", event.target.value)} aria-describedby="pub-cta-hint" className={`${field} h-11`}>
              {PUBLICATION_CTAS.map((cta) => (
                <option key={cta.id} value={cta.id}>
                  {cta.label}
                </option>
              ))}
            </select>
            <p id="pub-cta-hint" className={hint}>
              {PUBLICATION_CTAS.find((cta) => cta.id === form.cta)?.text}
            </p>

            <label className="mt-4 flex cursor-pointer items-start gap-3 rounded-2xl border border-[#dbe4ee] p-3.5">
              <input type="checkbox" checked={form.featured} onChange={(event) => set("featured", event.target.checked)} className="mt-0.5 h-4 w-4 accent-[#2d7fd8]" />
              <span>
                <span className="block text-sm font-semibold text-ocean-950">Feature on the publications page</span>
                <span className="mt-0.5 block text-xs leading-5 text-ink-muted">Shown large at the top. Only one article is featured at a time.</span>
              </span>
            </label>
          </section>

          <section className={card} aria-labelledby="pub-people">
            <h2 id="pub-people" className="text-base font-semibold text-ocean-950">
              Author and medical review
            </h2>
            <label htmlFor="pub-author" className={`${label} mt-4 block`}>
              Written by
            </label>
            <select id="pub-author" value={form.authorId ?? ""} onChange={(event) => set("authorId", event.target.value || null)} className={`${field} h-11`}>
              <option value="">The Valida Medical team</option>
              {people.map((person) => (
                <option key={person.id} value={person.id}>
                  {person.name}
                </option>
              ))}
            </select>

            <label htmlFor="pub-reviewer" className={`${label} mt-4 block`}>
              Medically reviewed by
            </label>
            <select id="pub-reviewer" value={form.reviewerId ?? ""} onChange={(event) => set("reviewerId", event.target.value || null)} className={`${field} h-11`}>
              <option value="">No medical review shown</option>
              {people.map((person) => (
                <option key={person.id} value={person.id}>
                  {person.name}
                  {person.role === "superadmin" ? " (super admin)" : ""}
                </option>
              ))}
            </select>
            {reviewer && !reviewer.title ? <p className={hint}>Tip: {reviewer.name.split(" ")[0]} can add a professional title (for example “Respiratory physiotherapist”) under Account, and it will show here.</p> : null}

            {form.reviewerId ? (
              <>
                <label htmlFor="pub-reviewed" className={`${label} mt-4 block`}>
                  Last reviewed
                </label>
                <input id="pub-reviewed" type="date" value={form.reviewedAt ?? ""} onChange={(event) => set("reviewedAt", event.target.value || null)} aria-describedby="pub-reviewed-hint" className={`${field} h-11`} />
                <p id="pub-reviewed-hint" className={hint}>
                  Leave empty to use the day it&apos;s published. Update it whenever the article is checked again.
                </p>
              </>
            ) : null}
          </section>

          <section className={card} aria-labelledby="pub-address">
            <h2 id="pub-address" className="text-base font-semibold text-ocean-950">
              Web address and previews
            </h2>
            <label htmlFor="pub-slug" className={`${label} mt-4 block`}>
              Web address
            </label>
            <div className="mt-1.5 flex items-center overflow-hidden rounded-xl border border-[#c3d0dd] bg-[#f7fbff] focus-within:border-ocean-700 focus-within:ring-4 focus-within:ring-ocean-100">
              <span className="shrink-0 pl-3 text-sm text-ink-muted">/publications/</span>
              <input
                id="pub-slug"
                value={form.slug}
                maxLength={LIMITS.slug}
                onChange={(event) => {
                  setSlugTouched(true);
                  set("slug", event.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-").replace(/-{2,}/g, "-"));
                }}
                onBlur={() => set("slug", slugify(form.slug) || form.slug)}
                aria-invalid={Boolean(errors.slug)}
                aria-describedby="pub-slug-hint pub-slug-error"
                className="h-11 min-w-0 flex-1 bg-white px-2 text-sm text-ocean-950 outline-none"
              />
            </div>
            <p id="pub-slug-hint" className={hint}>
              {saved.publishedAt ? "Changing this after publishing breaks links people have already shared." : "Filled in from the title until you change it."}
            </p>
            <FieldError id="pub-slug-error" text={errors.slug} />

            <p className="mt-5 text-xs font-semibold text-ink-muted">In Google</p>
            <div className="mt-1.5 rounded-2xl border border-[#dbe4ee] p-3.5" data-google-preview>
              <p className="truncate text-xs text-[#4d5156]">{pageUrl}</p>
              <p className="mt-0.5 line-clamp-2 text-[17px] leading-snug text-[#1a0dab]">{displayTitle} | Valida Medical</p>
              <p className="mt-1 line-clamp-2 text-[13px] leading-5 text-[#4d5156]">{form.summary || "Your summary appears here."}</p>
            </div>

            <p className="mt-4 text-xs font-semibold text-ink-muted">When shared on WhatsApp</p>
            <div className="mt-1.5 overflow-hidden rounded-xl bg-[#d9fdd3] p-1.5" data-share-preview>
              <div className="overflow-hidden rounded-lg bg-[#f0f2f5]">
                {form.coverUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element -- preview of the uploaded cover
                  <img src={form.coverUrl} alt="" className="aspect-video w-full object-cover" />
                ) : null}
                <div className="px-3 py-2">
                  <p className="line-clamp-2 text-[13px] font-semibold leading-snug text-[#111b21]">{displayTitle}</p>
                  <p className="mt-0.5 line-clamp-2 text-xs leading-4 text-[#667781]">{form.summary || "Your summary appears here."}</p>
                  <p className="mt-1 text-[11px] text-[#667781]">{siteHost.replace(/^https?:\/\//, "")}</p>
                </div>
              </div>
            </div>
          </section>

          {canDelete ? (
            <section className={card} aria-labelledby="pub-delete">
              <h2 id="pub-delete" className="text-base font-semibold text-ocean-950">
                Delete
              </h2>
              <p className={hint}>Removes the article and its images for good. To hide it but keep it, archive it instead.</p>
              {confirmDelete ? (
                <div className="mt-3 flex flex-wrap gap-2">
                  <button type="button" disabled={pending} onClick={remove} className="inline-flex items-center gap-2 rounded-full bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60">
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                    Yes, delete it
                  </button>
                  <button type="button" onClick={() => setConfirmDelete(false)} className="rounded-full border border-[#c3d0dd] bg-white px-4 py-2 text-sm font-semibold text-ocean-800">
                    Keep it
                  </button>
                </div>
              ) : (
                <button type="button" onClick={() => setConfirmDelete(true)} className="mt-3 inline-flex items-center gap-2 rounded-full border border-red-200 bg-white px-4 py-2 text-sm font-semibold text-red-700 hover:border-red-500">
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                  Delete publication
                </button>
              )}
            </section>
          ) : null}
        </aside>
      </div>
    </div>
    </>
  );
}
