import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PublicationEditor, type EditorInitial } from "@/components/admin/publications/PublicationEditor";
import { requireStaff } from "@/lib/admin/staffSession";
import { siteUrl } from "@/lib/email/sendEmail";
import { cleanDoc, publicationImageUrl } from "@/lib/publications/content";
import { getPublicationForEdit, listPublicationPeople, toFaqs } from "@/lib/publications/publicationData";
import type { PublicationStatus } from "@/lib/publications/options";

type Params = Promise<{ id: string }>;

export const metadata: Metadata = { title: "Edit publication" };

export default async function EditPublicationPage({ params }: { params: Params }) {
  const staff = await requireStaff();
  const { id } = await params;
  const [row, people] = await Promise.all([getPublicationForEdit(id), listPublicationPeople()]);
  if (!row) notFound();

  const initial: EditorInitial = {
    title: String(row.title),
    summary: String(row.summary ?? ""),
    slug: String(row.slug),
    topic: String(row.topic),
    tags: Array.isArray(row.tags) ? (row.tags as string[]) : [],
    body: cleanDoc(row.body),
    faqs: toFaqs(row.faqs),
    coverPath: (row.cover_path as string | null) ?? null,
    coverUrl: publicationImageUrl(row.cover_path as string | null),
    coverAlt: String(row.cover_alt ?? ""),
    cta: String(row.cta),
    featured: Boolean(row.featured),
    reviewedAt: (row.reviewed_at as string | null) ?? null,
    authorId: (row.author_id as string | null) ?? null,
    reviewerId: (row.reviewer_id as string | null) ?? null,
    status: row.status as PublicationStatus,
    publishedAt: (row.published_at as string | null) ?? null,
    updatedAt: String(row.updated_at),
  };

  // Keyed by id so moving between publications starts a fresh editor.
  return <PublicationEditor key={id} id={id} initial={initial} people={people} canDelete={staff.role !== "staff"} siteHost={siteUrl()} />;
}
