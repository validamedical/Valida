/**
 * Contact-form fields and validation, shared by the browser form and the /api/enquiries route
 * so both apply the same rules. The server also drops unknown fields and trims everything.
 */
import { enquiryForOptions, replyOptions, replyTimeOptions, topics, type FieldSpec, type Topic, type TopicId } from "@/components/contact/contactData";

export type EnquiryValues = Record<string, string>;
export type EnquiryErrors = Record<string, string>;

export const ENQUIRY_LIMITS = { text: 160, message: 2000 } as const;

export const baseFields: Record<string, FieldSpec> = {
  fullName: { name: "fullName", label: "Your name", type: "text", required: true, placeholder: "Full name" },
  email: { name: "email", label: "Email address", type: "email", placeholder: "you@example.com" },
  phone: { name: "phone", label: "Phone number", type: "tel", required: true, placeholder: "+254..." },
  location: { name: "location", label: "Location / area", type: "text", required: true, placeholder: "Town, estate or county" },
  organisation: { name: "organisation", label: "Organisation or facility", type: "text", placeholder: "Hospital, clinic or company name" },
  enquiryFor: { name: "enquiryFor", label: "This enquiry is for", type: "select", options: enquiryForOptions, required: true, placeholder: "Select who this is for" },
  replyBy: { name: "replyBy", label: "How should we reply?", type: "select", options: replyOptions, required: true, placeholder: "Select a contact method" },
  replyTime: { name: "replyTime", label: "Best time to reach you", type: "select", options: replyTimeOptions, placeholder: "Select a time" },
};

/** Topics offered on the contact form. Referrals have their own page (/refer-patient). */
export const formTopics = topics.filter((topic) => topic.id !== "referral") as (Topic & { id: Exclude<TopicId, "referral"> })[];

export const topicField: FieldSpec = {
  name: "topic",
  label: "What is your enquiry about?",
  type: "select",
  options: formTopics.map((topic) => topic.label),
  required: true,
  placeholder: "Select what your enquiry is about",
  wide: true,
};

export const topicFor = (values: EnquiryValues) => formTopics.find((topic) => topic.label === values.topic);

/** Every field shown for the chosen topic, in form order (message and consent are separate). */
export function enquiryFields(values: EnquiryValues): FieldSpec[] {
  return [topicField, ...(topicFor(values)?.fields ?? []), ...Object.values(baseFields)];
}

export function validateEnquiry(values: EnquiryValues): EnquiryErrors {
  const errors: EnquiryErrors = {};
  const value = (name: string) => (values[name] ?? "").trim();

  for (const field of enquiryFields(values)) {
    const current = value(field.name);
    if (field.required && !current) errors[field.name] = "This field is required.";
    else if (current && field.type === "select" && field.options && !field.options.includes(current)) errors[field.name] = "Choose one of the options.";
    else if (current.length > ENQUIRY_LIMITS.text) errors[field.name] = "Please shorten this.";
  }
  const phoneDigits = value("phone").replace(/\D/g, "").length;
  if (value("phone") && (phoneDigits < 9 || phoneDigits > 15)) errors.phone = "Enter a phone number we can reach you on.";
  if (value("email") && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value("email"))) errors.email = "Check the email address.";
  if (value("replyBy") === "Email" && !value("email")) errors.email = "Add an email address so we can reply by email.";
  if (!value("message")) errors.message = "Briefly tell us what you need.";
  else if (value("message").length > ENQUIRY_LIMITS.message) errors.message = `Keep this under ${ENQUIRY_LIMITS.message} characters.`;
  if (values.consent !== "Yes") errors.consent = "Please confirm so we can use these details to reply.";
  return errors;
}

/** Keep only the fields that belong to the chosen topic, as trimmed strings. */
export function toEnquiryValues(input: unknown): EnquiryValues {
  const source = (typeof input === "object" && input !== null ? input : {}) as Record<string, unknown>;
  const text = (name: string) => (typeof source[name] === "string" ? (source[name] as string).trim() : "");
  const values: EnquiryValues = { topic: text("topic") };
  for (const field of enquiryFields(values)) values[field.name] = text(field.name);
  values.message = text("message");
  values.consent = source.consent === "Yes" || source.consent === true ? "Yes" : "";
  return values;
}

/** Plain-text version used for WhatsApp, email and the team notification. */
export function buildEnquiry(values: EnquiryValues, reference?: string) {
  const topicLabel = topicFor(values)?.label ?? "General question";
  const lines = enquiryFields(values)
    .filter((field) => field.name !== "topic" && values[field.name]?.trim())
    .map((field) => `${field.label.replace(/\?$/, "")}: ${values[field.name].trim()}`);
  return {
    subject: `Website enquiry${reference ? ` ${reference}` : ""}: ${topicLabel}`,
    body: [reference ? `Reference: ${reference}` : "", `Enquiry: ${topicLabel}`, ...lines, "", "Message:", (values.message ?? "").trim()].filter((line, index) => index > 0 || line).join("\n"),
  };
}
