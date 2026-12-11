import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PublicationCard } from "@/components/publications/PublicationCard";
import { LiveRefresh } from "@/components/realtime/LiveRefresh";
import { listPublished } from "@/lib/publications/publicationData";
import { PUBLICATIONS_TOPIC } from "@/lib/realtime/topics";

/** The three newest publications. Hidden until the first article is published. */
export async function LatestPublications() {
  const articles = await listPublished({ limit: 3 });

  return (
    <>
      <LiveRefresh topic={PUBLICATIONS_TOPIC} />
      {articles.length ? (
        <section aria-labelledby="latest-publications-heading" className="bg-[#f7fbff]">
          <div className="mx-auto max-w-7xl px-6 py-16 sm:px-10 lg:px-12 lg:py-20">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h2 id="latest-publications-heading" className="text-3xl font-semibold tracking-tight text-ocean-950 sm:text-4xl">
                  Latest <span className="font-display font-normal italic text-ocean-700">publications</span>
                </h2>
                <p className="mt-2 max-w-xl text-sm leading-6 text-ink-muted">Practical guides from our clinicians on breathing, sleep, recovery and equipment at home.</p>
              </div>
              <Link href="/publications" className="group inline-flex items-center gap-1.5 text-sm font-semibold text-ocean-800 hover:text-ocean-950">
                All publications
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none" aria-hidden="true" />
              </Link>
            </div>
            <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3" data-latest-publications>
              {articles.map((card, index) => (
                <li key={card.id} className={index === 2 ? "sm:hidden lg:block" : undefined}>
                  <PublicationCard card={card} />
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}
    </>
  );
}
