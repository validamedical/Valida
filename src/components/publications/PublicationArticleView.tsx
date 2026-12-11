import Link from "next/link";
import { ArrowRight, BadgeCheck, ChevronDown, Clock, MessageCircleQuestion } from "lucide-react";
import { StaffAvatar } from "@/components/admin/StaffAvatar";
import { PublicationBody } from "@/components/publications/PublicationBody";
import { PublicationCard, PublicationCover } from "@/components/publications/PublicationCard";
import { ShareButtons } from "@/components/publications/ShareButtons";
import { siteConfig } from "@/config/site";
import { docOutline } from "@/lib/publications/content";
import { ctaFor, formatDate, topicLabel } from "@/lib/publications/options";
import type { PublicationArticle, PublicationCard as Card, PublicationPerson } from "@/lib/publications/publicationData";

function Person({ person, role, dark = false }: { person: PublicationPerson; role: string; dark?: boolean }) {
  return (
    <div className="flex min-w-0 items-center gap-3">
      <StaffAvatar name={person.name} url={person.avatarUrl} size={44} className={dark ? "bg-white/15 text-white ring-2 ring-white/25" : "bg-ocean-100 text-ocean-800 ring-2 ring-white"} />
      <div className="min-w-0 text-sm leading-5">
        <p className={dark ? "text-white/65" : "text-ink-muted"}>{role}</p>
        <p className={`font-semibold ${dark ? "text-white" : "text-ocean-950"}`}>
          {person.name}
          {person.title ? <span className={`font-normal ${dark ? "text-white/70" : "text-ink-muted"}`}>, {person.title}</span> : null}
        </p>
      </div>
    </div>
  );
}

/** One article, laid out for comfortable reading. Used by the public page and the admin preview. */
export function PublicationArticleView({ article, related, url }: { article: PublicationArticle; related: Card[]; url: string }) {
  const outline = docOutline(article.body);
  const sections = outline.filter((item) => item.level === 2);
  const cta = ctaFor(article.cta);
  const reviewedOn = article.reviewedAt ?? (article.reviewer ? article.publishedAt : null);

  const contents = sections.length >= 2 ? (
    <ol className="space-y-1 text-sm">
      {sections.map((section) => (
        <li key={section.id}>
          <a href={`#${section.id}`} className="block rounded-lg px-3 py-1.5 leading-5 text-ink-muted transition hover:bg-ocean-50 hover:text-ocean-900">
            {section.text}
          </a>
        </li>
      ))}
      {article.faqs.length ? (
        <li>
          <a href="#questions" className="block rounded-lg px-3 py-1.5 leading-5 text-ink-muted transition hover:bg-ocean-50 hover:text-ocean-900">
            Common questions
          </a>
        </li>
      ) : null}
    </ol>
  ) : null;

  return (
    <article data-publication-article>
      <header className="relative isolate overflow-hidden bg-[#0f2f4a] text-white">
        <div className="absolute inset-0 -z-10" aria-hidden="true">
          <div className="absolute -left-40 -top-40 h-[480px] w-[480px] rounded-full bg-[#2d7fd8]/35 blur-3xl" />
          <div className="absolute -bottom-48 right-0 h-[420px] w-[420px] rounded-full bg-[#4d9be8]/20 blur-3xl" />
        </div>
        <div className="mx-auto max-w-4xl px-6 pb-32 pt-10 sm:px-10 sm:pb-40 sm:pt-14">
          <nav aria-label="Breadcrumb" className="text-sm text-white/70">
            <ol className="flex flex-wrap items-center gap-1.5">
              <li>
                <Link href="/publications" className="hover:text-white">
                  Publications
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li>
                <Link href={`/publications?topic=${article.topic}`} className="hover:text-white">
                  {topicLabel(article.topic)}
                </Link>
              </li>
            </ol>
          </nav>
          <h1 className="mt-5 text-[2rem] font-semibold leading-[1.12] tracking-tight sm:text-5xl sm:leading-[1.08]">{article.title}</h1>
          {article.summary ? <p className="mt-5 max-w-3xl text-lg leading-8 text-white/80">{article.summary}</p> : null}
          <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-4">
            {article.author ? <Person person={article.author} role="Written by" dark /> : <p className="text-sm font-semibold text-white">By the {siteConfig.name} team</p>}
            {article.reviewer ? <Person person={article.reviewer} role="Medically reviewed by" dark /> : null}
          </div>
          <p className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-white/70">
            <span>
              Published <time dateTime={article.publishedAt}>{formatDate(article.publishedAt)}</time>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-4 w-4" aria-hidden="true" />
              {article.readMinutes} min read
            </span>
          </p>
        </div>
      </header>

      <div className="mx-auto -mt-24 max-w-5xl px-4 sm:-mt-32 sm:px-8">
        <PublicationCover card={article} priority sizes="(min-width: 1024px) 1024px, 100vw" className="aspect-[16/9] rounded-[22px] shadow-[0_24px_60px_rgba(15,47,74,0.25)] sm:rounded-[28px]" />
      </div>

      <div className="mx-auto grid max-w-6xl gap-10 px-6 pb-16 pt-10 sm:px-10 sm:pt-14 lg:grid-cols-[230px_minmax(0,1fr)] lg:gap-14 lg:pb-24">
        <aside className="hidden lg:block" aria-label="In this article">
          {contents ? (
            <div className="sticky top-8">
              <p className="px-3 text-sm font-semibold text-ocean-950">In this article</p>
              <div className="mt-3 border-l border-[#dbe4ee]">{contents}</div>
            </div>
          ) : null}
        </aside>

        <div className="min-w-0 max-w-[720px]">
          {contents ? (
            <details className="group mb-8 rounded-2xl border border-[#dbe4ee] bg-[#f7fbff] lg:hidden">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 text-sm font-semibold text-ocean-950 [&::-webkit-details-marker]:hidden">
                In this article
                <ChevronDown className="h-4 w-4 transition-transform group-open:rotate-180" aria-hidden="true" />
              </summary>
              <div className="px-1 pb-3">{contents}</div>
            </details>
          ) : null}

          <PublicationBody doc={article.body} />

          {article.faqs.length ? (
            <section id="questions" aria-labelledby="questions-heading" className="mt-14 scroll-mt-8">
              <h2 id="questions-heading" className="text-[1.55rem] font-semibold tracking-tight text-[#0f2f4a]">
                Common <span className="font-display font-normal italic text-ocean-700">questions</span>
              </h2>
              <div className="mt-5 divide-y divide-[#dbe4ee] rounded-2xl border border-[#dbe4ee] bg-white">
                {article.faqs.map((faq, index) => (
                  <details key={index} className="group px-5 py-1">
                    <summary className="flex cursor-pointer list-none items-start justify-between gap-4 py-4 text-[16px] font-semibold leading-6 text-ocean-950 [&::-webkit-details-marker]:hidden">
                      {faq.question}
                      <ChevronDown className="mt-1 h-4 w-4 shrink-0 text-ocean-700 transition-transform group-open:rotate-180" aria-hidden="true" />
                    </summary>
                    <p className="whitespace-pre-line pb-5 text-[16px] leading-7 text-[#243447]">{faq.answer}</p>
                  </details>
                ))}
              </div>
            </section>
          ) : null}

          {article.reviewer ? (
            <div className="mt-12 flex flex-col gap-4 rounded-2xl border border-[#dbe4ee] bg-[#f7fbff] p-5 sm:flex-row sm:items-center sm:justify-between" data-medical-review>
              <Person person={article.reviewer} role="Medically reviewed by" />
              {reviewedOn ? (
                <p className="inline-flex items-center gap-1.5 text-sm text-ink-muted">
                  <BadgeCheck className="h-4 w-4 text-[#1f7a4d]" aria-hidden="true" />
                  Last reviewed {formatDate(reviewedOn)}
                </p>
              ) : null}
            </div>
          ) : null}

          <section aria-labelledby="next-step-heading" className="relative isolate mt-8 overflow-hidden rounded-[24px] bg-[#0f2f4a] p-6 text-white sm:p-8">
            <div className="absolute -right-16 -top-16 -z-10 h-56 w-56 rounded-full bg-[#2d7fd8]/40 blur-3xl" aria-hidden="true" />
            <h2 id="next-step-heading" className="text-2xl font-semibold tracking-tight">
              {cta.label.split(" ").slice(0, -1).join(" ")} <span className="font-display font-normal italic text-[#b6d9ff]">{cta.label.split(" ").slice(-1)}</span>
            </h2>
            <p className="mt-2 max-w-lg text-[15px] leading-7 text-white/75">{cta.text}</p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Link href={cta.href} className="glass-blue-button inline-flex items-center gap-2 rounded-full px-5 py-3 text-sm font-semibold">
                {cta.label}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <a href={`https://wa.me/${siteConfig.contact.whatsapp}?text=${encodeURIComponent(`Hello Valida Medical, I read "${article.title}" and have a question.`)}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/20">
                <MessageCircleQuestion className="h-4 w-4" aria-hidden="true" />
                Ask us about this
              </a>
            </div>
          </section>

          <div className="mt-8 flex flex-col gap-4 border-t border-[#dbe4ee] pt-6 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm font-semibold text-ocean-950">Found this useful? Share it with someone who needs it.</p>
            <ShareButtons url={url} title={article.title} />
          </div>

          {article.tags.length ? (
            <ul className="mt-6 flex flex-wrap gap-2" aria-label="Tags">
              {article.tags.map((tag) => (
                <li key={tag} className="rounded-full bg-ocean-50 px-3 py-1 text-xs font-semibold text-ocean-800 ring-1 ring-ocean-200">
                  {tag}
                </li>
              ))}
            </ul>
          ) : null}

          <p className="mt-8 rounded-2xl bg-[#f4f6f8] px-5 py-4 text-[13px] leading-6 text-[#4b5866]">
            This article is general health information, not a diagnosis or a substitute for advice from your own clinician. If someone is struggling to breathe, has chest pain, blue lips or is hard to wake, call <a href="tel:999" className="font-semibold text-ocean-800 underline">999</a> or{" "}
            <a href="tel:112" className="font-semibold text-ocean-800 underline">112</a> or go to the nearest emergency department straight away.
          </p>
        </div>
      </div>

      {related.length ? (
        <section aria-labelledby="related-heading" className="border-t border-[#dbe7f1] bg-[#f7fbff]">
          <div className="mx-auto max-w-7xl px-6 py-14 sm:px-10 lg:px-12 lg:py-20">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <h2 id="related-heading" className="text-3xl font-semibold tracking-tight text-ocean-950">
                Keep <span className="font-display font-normal italic text-ocean-700">reading</span>
              </h2>
              <Link href="/publications" className="group inline-flex items-center gap-1.5 text-sm font-semibold text-ocean-800 hover:text-ocean-950">
                All publications
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none" aria-hidden="true" />
              </Link>
            </div>
            <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((card) => (
                <li key={card.id}>
                  <PublicationCard card={card} />
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}
    </article>
  );
}
