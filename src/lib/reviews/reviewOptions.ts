// Shared by the review window (client) and the submitReview server action, so both validate the same way.

export const REVIEW_SERVICES = [
  "Cardiopulmonary physiotherapy",
  "Clinical assessment",
  "Sleep services",
  "CPAP or bilevel setup",
  "Oxygen or equipment hire",
  "Equipment purchase",
  "Staff training",
  "Something else",
];

export const REVIEW_HIGHLIGHTS = ["Professional", "Caring", "On time", "Patient", "Clear explanations", "Good follow-up"];

export const NAME_STYLE_OPTIONS = [
  { value: "full", label: "My full name" },
  { value: "short", label: "First name and initial" },
  { value: "initials", label: "Initials only" },
  { value: "anonymous", label: "Anonymous" },
] as const;

export type NameStyle = (typeof NAME_STYLE_OPTIONS)[number]["value"];

export const NAME_STYLES: NameStyle[] = NAME_STYLE_OPTIONS.map((option) => option.value);

export const REVIEW_LIMITS = { minBody: 20, maxBody: 600, maxName: 120 };

/** The public name shown with a review, based on the reviewer's choice. */
export function displayName(name: string, style: NameStyle) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (style === "anonymous" || parts.length === 0) return "Anonymous";
  if (style === "full") return parts.join(" ");
  if (style === "short") return parts.length > 1 ? `${parts[0]} ${parts[parts.length - 1][0].toUpperCase()}.` : parts[0];
  return parts.map((part) => `${part[0].toUpperCase()}.`).join("");
}
