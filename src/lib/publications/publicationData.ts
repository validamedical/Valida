import "server-only";
import { cache } from "react";
import { unstable_rethrow } from "next/navigation";
import { connection } from "next/server";
import { products } from "@/components/products/productsData";
import { avatarUrl } from "@/lib/admin/avatar";
import { cleanDoc, publicationImageUrl, type DocNode } from "@/lib/publications/content";
import { isPublicationTopic, publicationState, type PublicationFaq, type PublicationStatus } from "@/lib/publications/options";
import { createAdminClient } from "@/lib/supabase/admin";

export type PublicationPerson = { name: string; title: string | null; avatarUrl: string | null };

export type PublicationCard = {
  id: string;
  slug: string;
  title: string;
  summary: string;
  topic: string;
  coverUrl: string | null;
  coverAlt: string;
  publishedAt: string;
  readMinutes: number;
  featured: boolean;
};

export type PublicationArticle = PublicationCard & {
  body: DocNode;
  faqs: PublicationFaq[];
  cta: string;
  tags: string[];
  author: PublicationPerson | null;
  reviewer: PublicationPerson | null;
  reviewedAt: string | null;
  updatedAt: string;
};

const CARD_COLUMNS = "id, slug, title, summary, topic, cover_path, cover_alt, published_at, read_minutes, featured";
const PEOPLE = "author:staff!publications_author_id_fkey(full_name, title, avatar_path), reviewer:staff!publications_reviewer_id_fkey(full_name, title, avatar_path)";

type Row = Record<string, unknown>;

const toCard = (row: Row): PublicationCard => ({
  id: String(row.id),
  slug: String(row.slug),
  title: String(row.title),
  summary: String(row.summary ?? ""),
  topic: String(row.topic),
  coverUrl: publicationImageUrl(row.cover_path as string | null),
  coverAlt: String(row.cover_alt ?? ""),
  publishedAt: String(row.published_at ?? row.updated_at ?? new Date().toISOString()),
  readMinutes: Number(row.read_minutes ?? 1),
  featured: Boolean(row.featured),
});

const toPerson = (value: unknown): PublicationPerson | null => {
  const person = (Array.isArray(value) ? value[0] : value) as Row | null | undefined;
  if (!person?.full_name) return null;
  return { name: String(person.full_name), title: (person.title as string | null) || null, avatarUrl: avatarUrl(person.avatar_path as string | null) };
};

export const toFaqs = (value: unknown): PublicationFaq[] =>
  Array.isArray(value)
    ? value
        .filter((faq): faq is PublicationFaq => typeof faq?.question === "string" && typeof faq?.answer === "string")
        .map(({ question, answer }) => ({ question, answer }))
    : [];

export const toArticle = (row: Row): PublicationArticle => ({
  ...toCard(row),
  body: cleanDoc(row.body),
  faqs: toFaqs(row.faqs),
  cta: String(row.cta ?? "contact"),
  tags: Array.isArray(row.tags) ? (row.tags as string[]) : [],
  author: toPerson(row.author),
  reviewer: toPerson(row.reviewer),
  reviewedAt: (row.reviewed_at as string | null) ?? null,
  updatedAt: String(row.updated_at),
});

/** Only letters, numbers, spaces and hyphens, so a search can't change the query's meaning. */
const searchTerm = (value: string | undefined) =>
  (value ?? "")
    .normalize("NFKC")
    .replace(/[^\p{L}\p{N}\s-]/gu, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 80);

/** Published articles, newest first, optionally for one topic or matching a search. */
export async function listPublished({ topic, q, limit = 60 }: { topic?: string; q?: string; limit?: number } = {}): Promise<PublicationCard[]> {
  // New and scheduled articles should appear on time, so this is read on each request.
  await connection();
  try {
    let query = createAdminClient()
      .from("publications")
      .select(CARD_COLUMNS)
      .eq("status", "published")
      .lte("published_at", new Date().toISOString())
      .order("published_at", { ascending: false })
      .limit(limit);
    if (topic && isPublicationTopic(topic)) query = query.eq("topic", topic);
    const term = searchTerm(q);
    if (term) query = query.or(["title", "summary", "body_text"].map((column) => `${column}.ilike.%${term}%`).join(","));
    const { data, error } = await query;
    if (error) throw error;
    return (data ?? []).map(toCard);
  } catch (error) {
    unstable_rethrow(error);
    console.error("Publications could not be loaded", error);
    return [];
  }
}

/** One published article by its web address, or null. Shared by the page and its metadata. */
export const getPublishedArticle = cache(async (slug: string): Promise<PublicationArticle | null> => {
  await connection();
  if (!/^[a-z0-9-]{3,90}$/.test(slug)) return null;
  try {
    const { data, error } = await createAdminClient()
      .from("publications")
      .select(`*, ${PEOPLE}`)
      .eq("slug", slug)
      .eq("status", "published")
      .lte("published_at", new Date().toISOString())
      .maybeSingle();
    if (error) throw error;
    return data ? toArticle(data) : null;
  } catch (error) {
    unstable_rethrow(error);
    console.error("Publication could not be loaded", error);
    return null;
  }
});

export type ProductGuide = { slug: string; title: string; readMinutes: number };

/**
 * Each product's guide, keyed by product id, but only once the article is live. Drafts, scheduled
 * articles and renamed web addresses are left out, so a product never links to a missing page.
 * Never rejects: if the lookup fails, products simply show no guide link.
 */
export async function publishedProductGuides(): Promise<Record<string, ProductGuide>> {
  await connection();
  const slugs = products.flatMap((product) => (product.guide ? [product.guide] : []));
  if (!slugs.length) return {};
  try {
    const { data, error } = await createAdminClient()
      .from("publications")
      .select("slug, title, read_minutes")
      .in("slug", slugs)
      .eq("status", "published")
      .lte("published_at", new Date().toISOString());
    if (error) throw error;
    const bySlug = new Map((data ?? []).map((row) => [row.slug as string, row]));
    const guides: Record<string, ProductGuide> = {};
    for (const product of products) {
      const row = product.guide ? bySlug.get(product.guide) : undefined;
      if (row) guides[product.id] = { slug: String(row.slug), title: String(row.title), readMinutes: Number(row.read_minutes ?? 1) };
    }
    return guides;
  } catch (error) {
    unstable_rethrow(error);
    console.error("Product guides could not be loaded", error);
    return {};
  }
}

/** Up to three more articles: same topic first, then the newest. */
export async function relatedPublications(article: PublicationCard, limit = 3) {
  const all = await listPublished({ limit: 24 });
  const others = all.filter((item) => item.id !== article.id);
  return [...others.filter((item) => item.topic === article.topic), ...others.filter((item) => item.topic !== article.topic)].slice(0, limit);
}

// ---- Admin -------------------------------------------------------------------------------------

export type AdminPublicationRow = PublicationCard & {
  status: PublicationStatus;
  state: ReturnType<typeof publicationState>;
  publishedAt: string;
  rawPublishedAt: string | null;
  updatedAt: string;
  authorName: string | null;
};

export async function listAdminPublications(): Promise<AdminPublicationRow[]> {
  const { data, error } = await createAdminClient()
    .from("publications")
    .select(`${CARD_COLUMNS}, status, updated_at, author:staff!publications_author_id_fkey(full_name)`)
    .order("updated_at", { ascending: false })
    .limit(500);
  if (error) throw error;
  return (data ?? []).map((row) => ({
    ...toCard(row),
    status: row.status as PublicationStatus,
    state: publicationState(row.status as PublicationStatus, row.published_at as string | null),
    rawPublishedAt: (row.published_at as string | null) ?? null,
    updatedAt: String(row.updated_at),
    authorName: toPerson(row.author)?.name ?? null,
  }));
}

/** Everything the editor needs for one publication, or null if it doesn't exist. */
export async function getPublicationForEdit(id: string) {
  if (!/^[0-9a-f-]{36}$/.test(id)) return null;
  const { data, error } = await createAdminClient().from("publications").select(`*, ${PEOPLE}`).eq("id", id).maybeSingle();
  if (error) throw error;
  return data as Row | null;
}

/** Active team members who can be named as an author or medical reviewer. */
export async function listPublicationPeople() {
  const { data, error } = await createAdminClient().from("staff").select("user_id, full_name, title, role, avatar_path").eq("active", true).order("full_name");
  if (error) throw error;
  return (data ?? []).map((row) => ({
    id: String(row.user_id),
    name: String(row.full_name),
    title: (row.title as string | null) || null,
    role: String(row.role),
    avatarUrl: avatarUrl(row.avatar_path as string | null),
  }));
}
