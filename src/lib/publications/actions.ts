"use server";

import { randomBytes, randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { after } from "next/server";
import { getWorkingStaff } from "@/lib/admin/staffSession";
import { broadcastChange } from "@/lib/realtime/broadcast";
import { PUBLICATIONS_TOPIC } from "@/lib/realtime/topics";
import { cleanDoc, docImagePaths, docText, PUBLICATION_BUCKET, publicationImageUrl, readMinutes, wordCount } from "@/lib/publications/content";
import { isPublicationCta, isPublicationTopic, isSlug, LIMITS, type PublicationFaq, type PublicationStatus } from "@/lib/publications/options";
import { sniffImage } from "@/lib/security/imageType";
import { createAdminClient } from "@/lib/supabase/admin";

export type PublicationInput = {
  title: string;
  summary: string;
  slug: string;
  topic: string;
  tags: string[];
  body: unknown;
  faqs: PublicationFaq[];
  coverPath: string | null;
  coverAlt: string;
  cta: string;
  featured: boolean;
  reviewedAt: string | null;
  authorId: string | null;
  reviewerId: string | null;
};

export type SaveIntent = "save" | "publish" | "schedule" | "unpublish" | "archive";

export type SaveResult = {
  ok: boolean;
  message: string;
  errors?: Partial<Record<"title" | "summary" | "slug" | "body" | "coverAlt" | "schedule" | "faqs", string>>;
  status?: PublicationStatus;
  publishedAt?: string | null;
  updatedAt?: string;
  reviewedAt?: string | null;
};

const SESSION_ENDED = "Your session has ended. Sign in again.";
const ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const oneLine = (value: unknown, max: number) => (typeof value === "string" ? value.replace(/\s+/g, " ").trim().slice(0, max) : "");
const todayInNairobi = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Nairobi" }).format(new Date());

/** Start a new draft and open it in the editor. Any admin can write. */
export async function createPublication() {
  const staff = await getWorkingStaff();
  if (!staff) redirect("/admin/login");

  const admin = createAdminClient();
  // Samuel (the super admin) reviews articles medically unless the writer picks someone else.
  const { data: reviewer } = await admin.from("staff").select("user_id").eq("role", "superadmin").eq("active", true).maybeSingle();
  const { data, error } = await admin
    .from("publications")
    .insert({
      title: "Untitled publication",
      slug: `untitled-${randomBytes(4).toString("hex")}`,
      author_id: staff.userId,
      reviewer_id: reviewer?.user_id ?? null,
      updated_by: staff.userId,
    })
    .select("id")
    .single();
  if (error || !data) {
    console.error("Publication draft not created", error);
    redirect("/admin/publications?error=create");
  }
  revalidatePath("/admin", "layout");
  redirect(`/admin/publications/${data.id}`);
}

/** Save the editor's content and optionally change what's live: publish, schedule, unpublish or archive. */
export async function savePublication(id: string, input: PublicationInput, intent: SaveIntent, options: { scheduleAt?: string | null; expectedUpdatedAt?: string | null } = {}): Promise<SaveResult> {
  const staff = await getWorkingStaff();
  if (!staff) return { ok: false, message: SESSION_ENDED };
  if (!ID.test(id)) return { ok: false, message: "This publication no longer exists." };

  const admin = createAdminClient();
  const { data: current, error: readError } = await admin.from("publications").select("status, published_at, updated_at, cover_path, reviewed_at").eq("id", id).maybeSingle();
  if (readError) {
    console.error("Publication read failed", readError);
    return { ok: false, message: "The publication couldn't be saved. Try again in a moment." };
  }
  if (!current) return { ok: false, message: "This publication was deleted by another admin." };
  // Two admins editing the same article: don't silently overwrite the other person's changes.
  if (options.expectedUpdatedAt && new Date(options.expectedUpdatedAt).getTime() !== new Date(current.updated_at).getTime()) {
    return { ok: false, message: "Another admin saved changes to this publication while you were editing. Copy anything you need, then reload the page to see the latest version." };
  }

  // ---- Clean and check every field --------------------------------------------------------------
  const errors: SaveResult["errors"] = {};
  const title = oneLine(input.title, LIMITS.title);
  const summary = oneLine(input.summary, LIMITS.summary);
  const slug = oneLine(input.slug, LIMITS.slug).toLowerCase();
  const topic = isPublicationTopic(input.topic) ? input.topic : "breathing";
  const cta = isPublicationCta(input.cta) ? input.cta : "contact";
  const tags = [...new Set((Array.isArray(input.tags) ? input.tags : []).map((tag) => oneLine(tag, LIMITS.tag)).filter(Boolean))].slice(0, LIMITS.tags);
  const body = cleanDoc(input.body);
  const bodyText = docText(body);
  const faqs = (Array.isArray(input.faqs) ? input.faqs : [])
    .map((faq) => ({ question: oneLine(faq?.question, LIMITS.question), answer: typeof faq?.answer === "string" ? faq.answer.trim().slice(0, LIMITS.answer) : "" }))
    .filter((faq) => faq.question || faq.answer)
    .slice(0, LIMITS.faqs);
  const coverPath = input.coverPath && new RegExp(`^${id}/[0-9a-f-]{36}\\.(webp|jpg|png)$`).test(input.coverPath) ? input.coverPath : null;
  const coverAlt = oneLine(input.coverAlt, LIMITS.coverAlt);
  const reviewedAt = typeof input.reviewedAt === "string" && /^\d{4}-\d{2}-\d{2}$/.test(input.reviewedAt) && !Number.isNaN(Date.parse(input.reviewedAt)) ? input.reviewedAt : null;

  if (!title) errors.title = "Give the publication a title.";
  if (!isSlug(slug)) errors.slug = "Use 3 to 90 lowercase letters, numbers and single hyphens.";
  if (faqs.some((faq) => !faq.question || !faq.answer)) errors.faqs = "Each question needs an answer (or remove it).";

  const goingLive = intent === "publish" || intent === "schedule" || (intent === "save" && current.status === "published");
  if (goingLive) {
    if (title === "Untitled publication") errors.title = "Give the publication a real title before it goes live.";
    if (summary.length < 30) errors.summary = "Write a summary of at least a sentence. It appears on cards and in Google.";
    if (wordCount(bodyText) < 60) errors.body = "The article is very short. Write at least a few paragraphs before it goes live.";
    if (coverPath && coverAlt.length < 5) errors.coverAlt = "Describe the cover image for people using screen readers.";
  }

  let scheduleAt: string | null = null;
  if (intent === "schedule") {
    const when = options.scheduleAt ? new Date(options.scheduleAt) : null;
    if (!when || Number.isNaN(when.getTime())) errors.schedule = "Choose a date and time.";
    else if (when.getTime() < Date.now() + 60_000) errors.schedule = "Choose a time in the future, or publish now.";
    else if (when.getTime() > Date.now() + 366 * 86_400_000) errors.schedule = "Choose a date within the next year.";
    else scheduleAt = when.toISOString();
  }

  const people = [input.authorId, input.reviewerId].filter((value): value is string => typeof value === "string" && ID.test(value));
  const { data: team } = people.length ? await admin.from("staff").select("user_id").in("user_id", people).eq("active", true) : { data: [] };
  const known = new Set((team ?? []).map((row) => row.user_id as string));
  const authorId = input.authorId && known.has(input.authorId) ? input.authorId : null;
  const reviewerId = input.reviewerId && known.has(input.reviewerId) ? input.reviewerId : null;

  if (Object.keys(errors).length) {
    return { ok: false, errors, message: goingLive ? "A few things need fixing before this can go live." : "A few things need fixing before this can be saved." };
  }

  // ---- What's live after this save ----------------------------------------------------------------
  let status = current.status as PublicationStatus;
  let publishedAt = current.published_at as string | null;
  const now = new Date();
  if (intent === "publish") {
    const alreadyLive = status === "published" && publishedAt && new Date(publishedAt) <= now;
    status = "published";
    if (!alreadyLive) publishedAt = now.toISOString();
  } else if (intent === "schedule") {
    status = "published";
    publishedAt = scheduleAt;
  } else if (intent === "unpublish") {
    status = "draft";
    publishedAt = null;
  } else if (intent === "archive") status = "archived";

  const finalReviewedAt = reviewedAt ?? (reviewerId && (intent === "publish" || intent === "schedule") ? todayInNairobi() : null);

  const { data: saved, error } = await admin
    .from("publications")
    .update({
      title,
      summary,
      slug,
      topic,
      tags,
      body,
      body_text: bodyText.slice(0, 200000),
      read_minutes: readMinutes(bodyText),
      faqs,
      cover_path: coverPath,
      cover_alt: coverPath ? coverAlt : "",
      cta,
      featured: Boolean(input.featured),
      reviewed_at: finalReviewedAt,
      author_id: authorId,
      reviewer_id: reviewerId,
      updated_by: staff.userId,
      status,
      published_at: publishedAt,
    })
    .eq("id", id)
    .select("status, published_at, updated_at, reviewed_at")
    .single();

  if (error || !saved) {
    if (error?.code === "23505") return { ok: false, errors: { slug: "Another publication already uses this web address. Change it slightly." }, message: "That web address is taken." };
    console.error("Publication save failed", error);
    return { ok: false, message: "The publication couldn't be saved. Try again in a moment." };
  }

  // Only one featured article at a time: the newest choice wins.
  if (input.featured) await admin.from("publications").update({ featured: false }).neq("id", id).eq("featured", true);

  const wasPublic = current.status === "published";
  const isPublic = saved.status === "published";
  after(async () => {
    await removeUnusedImages(id, [coverPath, ...docImagePaths(body)]);
    if (wasPublic || isPublic) await broadcastChange(PUBLICATIONS_TOPIC);
  });
  revalidatePath("/admin", "layout");

  const messages: Record<SaveIntent, string> = {
    save: isPublic ? "Saved. The live article is updated." : "Draft saved.",
    publish: "Published. It's live on the website now.",
    schedule: "Scheduled. It will appear on the website at the chosen time.",
    unpublish: "Unpublished. It's back to a draft and no longer on the website.",
    archive: "Archived. It's hidden from the website but kept here.",
  };
  return { ok: true, message: messages[intent], status: saved.status, publishedAt: saved.published_at, updatedAt: saved.updated_at, reviewedAt: saved.reviewed_at };
}

/** Upload a cover or in-article image (already resized and cropped in the browser). */
export async function uploadPublicationImage(id: string, formData: FormData): Promise<{ ok: boolean; message?: string; path?: string; url?: string }> {
  const staff = await getWorkingStaff();
  if (!staff) return { ok: false, message: SESSION_ENDED };
  if (!ID.test(id)) return { ok: false, message: "This publication no longer exists." };

  const file = formData.get("image");
  if (!(file instanceof File) || file.size === 0) return { ok: false, message: "Choose an image first." };
  if (file.size > 3 * 1024 * 1024) return { ok: false, message: "That image is too large. Try a smaller one." };
  const bytes = new Uint8Array(await file.arrayBuffer());
  const image = sniffImage(bytes);
  if (!image) return { ok: false, message: "Use a JPG, PNG or WebP image." };

  const admin = createAdminClient();
  const { data: exists } = await admin.from("publications").select("id").eq("id", id).maybeSingle();
  if (!exists) return { ok: false, message: "This publication was deleted by another admin." };

  const path = `${id}/${randomUUID()}.${image.ext}`;
  const { error } = await admin.storage.from(PUBLICATION_BUCKET).upload(path, bytes, { contentType: image.type, cacheControl: "31536000", upsert: false });
  if (error) {
    console.error("Publication image upload failed", error);
    return { ok: false, message: "The image couldn't be uploaded. Try again in a moment." };
  }
  return { ok: true, path, url: publicationImageUrl(path) ?? undefined };
}

/** Delete a publication and its images for good. */
export async function deletePublication(id: string): Promise<{ ok: false; message: string }> {
  const staff = await getWorkingStaff();
  if (!staff) return { ok: false, message: SESSION_ENDED };
  if (staff.role === "staff") return { ok: false, message: "Only admins can delete publications." };
  if (!ID.test(id)) return { ok: false, message: "This publication no longer exists." };

  const admin = createAdminClient();
  const { data, error } = await admin.from("publications").delete().eq("id", id).select("status").maybeSingle();
  if (error) {
    console.error("Publication delete failed", error);
    return { ok: false, message: "The publication couldn't be deleted. Try again in a moment." };
  }
  after(async () => {
    await removeUnusedImages(id, []);
    if (data?.status === "published") await broadcastChange(PUBLICATIONS_TOPIC);
  });
  revalidatePath("/admin", "layout");
  redirect("/admin/publications?deleted=1");
}

/** Remove stored images of this publication that are no longer used by its cover or body. */
async function removeUnusedImages(id: string, keep: (string | null)[]) {
  try {
    const storage = createAdminClient().storage.from(PUBLICATION_BUCKET);
    const { data } = await storage.list(id, { limit: 1000 });
    const used = new Set(keep.filter(Boolean));
    const unused = (data ?? []).map((file) => `${id}/${file.name}`).filter((path) => !used.has(path));
    if (unused.length) await storage.remove(unused);
  } catch (error) {
    console.error("Unused publication images not removed", error);
  }
}
