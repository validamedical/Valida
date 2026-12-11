import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PublicationArticleView } from "@/components/publications/PublicationArticleView";
import { LiveRefresh } from "@/components/realtime/LiveRefresh";
import { siteConfig } from "@/config/site";
import { siteUrl } from "@/lib/email/sendEmail";
import { topicLabel } from "@/lib/publications/options";
import { getPublishedArticle, relatedPublications, type PublicationArticle } from "@/lib/publications/publicationData";
import { PUBLICATIONS_TOPIC } from "@/lib/realtime/topics";

type Params = Promise<{ slug: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const article = await getPublishedArticle(slug);
  if (!article) return { title: "Publication not found", robots: { index: false } };
  const images = article.coverUrl ? [{ url: article.coverUrl, width: 1600, height: 900, alt: article.coverAlt || article.title }] : undefined;
  return {
    title: article.title,
    description: article.summary,
    alternates: { canonical: `/publications/${article.slug}` },
    openGraph: {
      type: "article",
      title: article.title,
      description: article.summary,
      url: siteUrl(`/publications/${article.slug}`),
      siteName: siteConfig.name,
      publishedTime: article.publishedAt,
      modifiedTime: article.updatedAt,
      section: topicLabel(article.topic),
      tags: article.tags,
      images,
    },
    twitter: { card: images ? "summary_large_image" : "summary", title: article.title, description: article.summary, images: images?.map((image) => image.url) },
  };
}

/** Structured data so search engines understand this is a medically reviewed health article. */
function structuredData(article: PublicationArticle, url: string) {
  const person = (value: PublicationArticle["author"]) => (value ? { "@type": "Person", name: value.name, ...(value.title ? { jobTitle: value.title } : {}) } : undefined);
  const organisation = { "@type": "MedicalOrganization", name: siteConfig.name, url: siteUrl(), logo: siteUrl("/logo-mark.svg") };
  const page = {
    "@context": "https://schema.org",
    "@type": "MedicalWebPage",
    url,
    name: article.title,
    description: article.summary,
    inLanguage: "en-KE",
    datePublished: article.publishedAt,
    dateModified: article.updatedAt,
    ...(article.reviewer ? { reviewedBy: person(article.reviewer), lastReviewed: article.reviewedAt ?? article.publishedAt.slice(0, 10) } : {}),
    mainEntity: {
      "@type": "Article",
      headline: article.title.slice(0, 110),
      description: article.summary,
      ...(article.coverUrl ? { image: [article.coverUrl] } : {}),
      datePublished: article.publishedAt,
      dateModified: article.updatedAt,
      author: person(article.author) ?? organisation,
      publisher: organisation,
      articleSection: topicLabel(article.topic),
      ...(article.tags.length ? { keywords: article.tags.join(", ") } : {}),
    },
  };
  const faq = article.faqs.length
    ? {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: article.faqs.map((item) => ({ "@type": "Question", name: item.question, acceptedAnswer: { "@type": "Answer", text: item.answer } })),
      }
    : null;
  // "<" is escaped so article text can never close the script tag.
  return JSON.stringify(faq ? [page, faq] : page).replace(/</g, "\\u003c");
}

export default async function PublicationPage({ params }: { params: Params }) {
  const { slug } = await params;
  const article = await getPublishedArticle(slug);
  if (!article) notFound();
  const related = await relatedPublications(article);
  const url = siteUrl(`/publications/${article.slug}`);

  return (
    <>
      <LiveRefresh topic={PUBLICATIONS_TOPIC} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: structuredData(article, url) }} />
      <PublicationArticleView article={article} related={related} url={url} />
    </>
  );
}
