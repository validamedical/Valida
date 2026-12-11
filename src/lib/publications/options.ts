// Shared by the admin editor (browser) and the server, so both use the same lists and rules.

export const PUBLICATION_TOPICS = [
  { id: "breathing", label: "Breathing and lung health", short: "Breathing", description: "COPD, oxygen therapy, asthma and recovering after chest illness." },
  { id: "sleep", label: "Sleep", short: "Sleep", description: "Sleep apnoea, snoring, CPAP and bilevel therapy." },
  { id: "physiotherapy", label: "Physiotherapy and recovery", short: "Physiotherapy", description: "Chest physiotherapy, rehabilitation and getting strong again." },
  { id: "equipment", label: "Equipment guides", short: "Equipment", description: "Choosing, using and caring for medical equipment at home." },
  { id: "caregivers", label: "Caregivers and families", short: "Caregivers", description: "Practical help for the people caring at home." },
  { id: "clinicians", label: "For clinicians and facilities", short: "Clinicians", description: "Referrals, shared care and training for healthcare teams." },
  { id: "news", label: "News from Valida", short: "News", description: "New services, equipment and updates from our team." },
] as const;

export type PublicationTopic = (typeof PUBLICATION_TOPICS)[number]["id"];
export const isPublicationTopic = (value: unknown): value is PublicationTopic => PUBLICATION_TOPICS.some((topic) => topic.id === value);
export const topicLabel = (id: string) => PUBLICATION_TOPICS.find((topic) => topic.id === id)?.label ?? "Publication";
export const topicShort = (id: string) => PUBLICATION_TOPICS.find((topic) => topic.id === id)?.short ?? "Publication";

/** The one next step offered at the end of each article. */
export const PUBLICATION_CTAS = [
  { id: "appointment", label: "Book an assessment", text: "Talk to our clinicians about an assessment or a physiotherapy session, at our clinic or at home.", href: "/contact?topic=appointment#enquiry" },
  { id: "sleep", label: "Book a sleep assessment", text: "Worried about snoring, tiredness or pauses in breathing at night? We can test and advise.", href: "/contact?topic=appointment#enquiry" },
  { id: "hire", label: "Ask about hiring equipment", text: "Oxygen concentrators, CPAP and more, delivered, set up and supported by our team.", href: "/contact?topic=hire#enquiry" },
  { id: "shop", label: "Browse our equipment", text: "See the equipment and supplies we sell and hire, with setup and follow-up included.", href: "/products" },
  { id: "refer", label: "Refer a patient", text: "Clinicians, hospitals and families can refer a patient to us in a few minutes.", href: "/refer-patient" },
  { id: "training", label: "Train your team", text: "Practical sessions on equipment and respiratory care for nurses and caregivers.", href: "/contact?topic=training#enquiry" },
  { id: "contact", label: "Talk to our team", text: "Questions about anything in this article? Our team replies within a day.", href: "/contact#enquiry" },
] as const;

export type PublicationCta = (typeof PUBLICATION_CTAS)[number]["id"];
export const isPublicationCta = (value: unknown): value is PublicationCta => PUBLICATION_CTAS.some((cta) => cta.id === value);
export const ctaFor = (id: string) => PUBLICATION_CTAS.find((cta) => cta.id === id) ?? PUBLICATION_CTAS[PUBLICATION_CTAS.length - 1];

export type PublicationStatus = "draft" | "published" | "archived";
export type PublicationFaq = { question: string; answer: string };

export const LIMITS = { title: 160, summary: 300, slug: 90, tag: 30, tags: 8, coverAlt: 200, faqs: 12, question: 200, answer: 1200 } as const;

/** A web address from a title: "Living with COPD at home" → "living-with-copd-at-home". */
export function slugify(value: string) {
  return value
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, LIMITS.slug)
    .replace(/-+$/g, "");
}

export const isSlug = (value: string) => value.length >= 3 && value.length <= LIMITS.slug && /^[a-z0-9]+(-[a-z0-9]+)*$/.test(value);

/** How a publication's state is described to staff. A published article with a future date is scheduled. */
export function publicationState(status: PublicationStatus, publishedAt: string | null, now = Date.now()) {
  if (status === "published" && publishedAt && new Date(publishedAt).getTime() > now) return "scheduled" as const;
  return status;
}

export const STATE_LABEL = { draft: "Draft", scheduled: "Scheduled", published: "Published", archived: "Archived" } as const;

/** Dates for readers in Kenya, whatever the server's own time zone. */
export const formatDate = (value: string | Date) =>
  new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "Africa/Nairobi" }).format(new Date(value));
export const formatDateTime = (value: string | Date) =>
  new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "Africa/Nairobi" }).format(new Date(value));
