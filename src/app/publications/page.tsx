import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BookOpenText, Search } from "lucide-react";
import { PublicationCard, PublicationCover } from "@/components/publications/PublicationCard";
import { LiveRefresh } from "@/components/realtime/LiveRefresh";
import { formatDate, isPublicationTopic, PUBLICATION_TOPICS, topicLabel, topicShort } from "@/lib/publications/options";
import { listPublished } from "@/lib/publications/publicationData";
import { PUBLICATIONS_TOPIC } from "@/lib/realtime/topics";

export const metadata: Metadata = {
  title: "Publications",
  description: "Clear, practical health guides from Valida Medical on breathing, sleep, physiotherapy, home equipment and caring for someone at home.",
  alternates: { canonical: "/publications" },
  openGraph: { title: "Publications | Valida Medical", description: "Practical guides on breathing, sleep, physiotherapy and medical equipment at home.", type: "website" },
};

type Search = Promise<{ topic?: string; q?: string }>;

export default async function PublicationsPage({ searchParams }: { searchParams: Search }) {
  const { topic: topicParam, q: qParam } = await searchParams;
  const topic = isPublicationTopic(topicParam) ? topicParam : undefined;
  const q = typeof qParam === "string" ? qParam.trim().slice(0, 80) : "";
  const filtered = Boolean(topic || q);

  const articles = await listPublished({ topic, q });
  const featured = filtered ? null : (articles.find((article) => article.featured) ?? articles[0] ?? null);
  const rest = featured ? articles.filter((article) => article.id !== featured.id) : articles;

  const chip = (active: boolean) =>
    `shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition-colors ${active ? "bg-white text-ocean-900" : "bg-white/10 text-white ring-1 ring-white/20 hover:bg-white/20"}`;

  return (
    <>
      <LiveRefresh topic={PUBLICATIONS_TOPIC} />
      <section aria-labelledby="publications-heading" className="relative isolate overflow-hidden bg-[#0f2f4a] text-white">
        <div className="absolute inset-0 -z-10" aria-hidden="true">
          <div className="absolute -left-40 -top-40 h-[520px] w-[520px] rounded-full bg-[#2d7fd8]/35 blur-3xl" />
          <div className="absolute -bottom-40 right-0 h-[420px] w-[420px] rounded-full bg-[#4d9be8]/20 blur-3xl" />
        </div>
        <div className="mx-auto max-w-7xl px-6 py-14 sm:px-10 sm:py-20 lg:px-12">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <h1 id="publications-heading" className="text-4xl font-semibold leading-[1.08] tracking-tight sm:text-5xl lg:text-[3.4rem]">
                Clear guidance for <span className="font-display font-normal italic text-[#b6d9ff]">better breathing,</span> sleep and recovery.
              </h1>
              <p className="mt-5 max-w-xl text-[15px] leading-7 text-white/75">
                Practical articles from our clinicians for patients, families and care teams: what to look out for, how to use equipment safely, and when to ask for help.
              </p>
            </div>
            <form role="search" action="/publications" className="relative lg:col-span-5">
              {topic ? <input type="hidden" name="topic" value={topic} /> : null}
              <label htmlFor="publication-search" className="sr-only">
                Search publications
              </label>
              <Search className="pointer-events-none absolute left-5 top-1/2 h-5 w-5 -translate-y-1/2 text-ocean-800" aria-hidden="true" />
              <input
                id="publication-search"
                name="q"
                type="search"
                defaultValue={q}
                maxLength={80}
                placeholder="Search articles"
                className="h-14 w-full rounded-full border border-white/30 bg-white pl-13 pr-28 text-[15px] text-ocean-950 shadow-[0_18px_40px_rgba(0,0,0,0.2)] outline-none placeholder:text-[#6b7a8a] focus:ring-4 focus:ring-[#b6d9ff]/50"
              />
              <button type="submit" className="glass-blue-button absolute right-2 top-1/2 -translate-y-1/2 rounded-full px-5 py-2.5 text-sm font-semibold">
                Search
              </button>
            </form>
          </div>

          <nav aria-label="Topics" className="-mx-6 mt-10 flex gap-2 overflow-x-auto px-6 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0">
            <Link href={q ? `/publications?q=${encodeURIComponent(q)}` : "/publications"} aria-current={!topic ? "page" : undefined} className={chip(!topic)}>
              All topics
            </Link>
            {PUBLICATION_TOPICS.map((item) => (
              <Link
                key={item.id}
                href={`/publications?topic=${item.id}${q ? `&q=${encodeURIComponent(q)}` : ""}`}
                aria-current={topic === item.id ? "page" : undefined}
                title={item.description}
                className={chip(topic === item.id)}
              >
                {item.short}
              </Link>
            ))}
          </nav>
        </div>
      </section>

      <section aria-label="Articles" className="bg-[#f7fbff]">
        <div className="mx-auto max-w-7xl px-6 py-12 sm:px-10 lg:px-12 lg:py-16">
          {filtered ? (
            <div className="mb-8 flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-ink-muted" aria-live="polite">
                {articles.length === 1 ? "1 article" : `${articles.length} articles`}
                {topic ? (
                  <>
                    {" "}
                    in <span className="font-semibold text-ocean-950">{topicLabel(topic)}</span>
                  </>
                ) : null}
                {q ? (
                  <>
                    {" "}
                    matching <span className="font-semibold text-ocean-950">“{q}”</span>
                  </>
                ) : null}
              </p>
              <Link href="/publications" className="text-sm font-semibold text-ocean-800 hover:text-ocean-950">
                Clear filters
              </Link>
            </div>
          ) : null}

          {featured ? (
            <article className="group relative mb-10 grid overflow-hidden rounded-[26px] border border-[#dbe7f1] bg-white shadow-[0_18px_44px_rgba(15,47,74,0.08)] lg:grid-cols-2" data-featured-publication>
              <PublicationCover card={featured} decorative priority sizes="(min-width: 1024px) 640px, 100vw" className="aspect-[16/9] lg:aspect-auto lg:min-h-[360px]" />
              <div className="flex flex-col justify-center p-6 sm:p-10">
                <p className="text-sm font-semibold text-ocean-700">
                  {featured.featured ? "Featured" : "Latest"} · {topicShort(featured.topic)}
                </p>
                <h2 className="mt-3 text-2xl font-semibold leading-tight tracking-tight text-ocean-950 sm:text-[2rem]">
                  <Link href={`/publications/${featured.slug}`} className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none group-focus-within:underline">
                    {featured.title}
                  </Link>
                </h2>
                <p className="mt-3 text-[15px] leading-7 text-ink-muted">{featured.summary}</p>
                <p className="mt-6 flex flex-wrap items-center justify-between gap-x-3 gap-y-2 text-sm text-ink-muted">
                  <span className="whitespace-nowrap">
                    <time dateTime={featured.publishedAt}>{formatDate(featured.publishedAt)}</time> · {featured.readMinutes} min read
                  </span>
                  <span className="inline-flex items-center gap-1.5 whitespace-nowrap font-semibold text-ocean-800" aria-hidden="true">
                    Read article
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none" />
                  </span>
                </p>
              </div>
            </article>
          ) : null}

          {rest.length ? (
            <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3" data-publication-grid>
              {rest.map((card) => (
                <li key={card.id}>
                  <PublicationCard card={card} headingLevel={featured ? "h3" : "h2"} />
                </li>
              ))}
            </ul>
          ) : !featured ? (
            <div className="rounded-[24px] border border-dashed border-[#c3d0dd] bg-white px-6 py-14 text-center">
              <BookOpenText className="mx-auto h-9 w-9 text-ocean-700" aria-hidden="true" />
              <h2 className="mt-4 text-xl font-semibold text-ocean-950">{filtered ? "No articles match yet" : "Our first articles are on the way"}</h2>
              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-ink-muted">
                {filtered ? "Try another topic or a simpler search word." : "We're writing practical guides on breathing, sleep and equipment care. In the meantime, our team is happy to answer your questions."}
              </p>
              <Link href={filtered ? "/publications" : "/contact"} className="glass-blue-button mt-6 inline-flex items-center gap-2 rounded-full px-5 py-3 text-sm font-semibold">
                {filtered ? "See all articles" : "Ask our team"}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          ) : null}
        </div>
      </section>
    </>
  );
}
