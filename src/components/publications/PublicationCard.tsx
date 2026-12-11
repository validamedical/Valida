import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, BookOpenText } from "lucide-react";
import { formatDate, topicShort } from "@/lib/publications/options";
import type { PublicationCard as Card } from "@/lib/publications/publicationData";

/** The cover, or a calm branded panel when an article has no cover image. */
export function PublicationCover({ card, sizes, priority = false, decorative = false, className = "" }: { card: Card; sizes: string; priority?: boolean; decorative?: boolean; className?: string }) {
  return (
    <span className={`relative block overflow-hidden bg-gradient-to-br from-[#1d5b97] via-[#174a7a] to-[#0f2f4a] ${className}`}>
      {card.coverUrl ? (
        <Image src={card.coverUrl} alt={decorative ? "" : card.coverAlt} fill sizes={sizes} preload={priority} className="object-cover transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:transition-none" />
      ) : (
        <>
          <span className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-[#70b4f2]/25 blur-2xl" aria-hidden="true" />
          <BookOpenText className="absolute bottom-4 left-4 h-8 w-8 text-white/55" aria-hidden="true" />
        </>
      )}
    </span>
  );
}

export function PublicationCard({ card, headingLevel = "h3" }: { card: Card; headingLevel?: "h2" | "h3" }) {
  const Heading = headingLevel;
  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-[22px] border border-[#dbe7f1] bg-white shadow-[0_10px_28px_rgba(15,47,74,0.06)] transition-[translate,box-shadow] duration-200 hover:-translate-y-0.5 hover:shadow-[0_18px_40px_rgba(15,47,74,0.12)] motion-reduce:transition-none motion-reduce:hover:translate-y-0">
      <PublicationCover card={card} decorative sizes="(min-width: 1024px) 380px, (min-width: 640px) 50vw, 100vw" className="aspect-[16/9]" />
      <div className="flex flex-1 flex-col p-5">
        <p className="text-xs font-semibold text-ocean-700">{topicShort(card.topic)}</p>
        <Heading className="mt-2 text-lg font-semibold leading-snug tracking-tight text-ocean-950">
          <Link href={`/publications/${card.slug}`} className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none group-focus-within:underline">
            {card.title}
          </Link>
        </Heading>
        <p className="mt-2 line-clamp-3 text-sm leading-6 text-ink-muted">{card.summary}</p>
        <div className="mt-auto flex items-center justify-between gap-3 pt-5 text-xs text-ink-muted">
          <span>
            <time dateTime={card.publishedAt}>{formatDate(card.publishedAt)}</time> · {card.readMinutes} min read
          </span>
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-ocean-50 text-ocean-800 transition group-hover:bg-ocean-800 group-hover:text-white" aria-hidden="true">
            <ArrowUpRight className="h-4 w-4" />
          </span>
        </div>
      </div>
    </article>
  );
}
