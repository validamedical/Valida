import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/email/sendEmail";
import { listPublished } from "@/lib/publications/publicationData";

/** Public pages and every published article, read fresh so new publications are listed straight away. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const pages: MetadataRoute.Sitemap = [
    { url: siteUrl("/"), changeFrequency: "weekly", priority: 1 },
    { url: siteUrl("/services"), changeFrequency: "monthly", priority: 0.9 },
    { url: siteUrl("/products"), changeFrequency: "weekly", priority: 0.9 },
    { url: siteUrl("/publications"), changeFrequency: "weekly", priority: 0.8 },
    { url: siteUrl("/contact"), changeFrequency: "yearly", priority: 0.6 },
    { url: siteUrl("/refer-patient"), changeFrequency: "yearly", priority: 0.6 },
  ];
  const articles = await listPublished({ limit: 1000 });
  return [...pages, ...articles.map((article) => ({ url: siteUrl(`/publications/${article.slug}`), lastModified: new Date(article.publishedAt), changeFrequency: "monthly" as const, priority: 0.7 }))];
}
