import "server-only";

import { buildEnquiry, topicFor, type EnquiryValues } from "@/lib/enquiries/enquiryForm";
import { renderBrandedEmail } from "@/lib/email/emailTemplate";
import { sendTeamEmail, siteUrl } from "@/lib/email/sendEmail";
import { createAdminClient } from "@/lib/supabase/admin";

const orNull = (value: string | undefined) => value?.trim() || null;

/** Store a validated enquiry. Throws if it could not be saved. */
export async function saveEnquiry(values: EnquiryValues, reference: string, ipHash: string, customerUserId: string | null = null) {
  const topic = topicFor(values);
  if (!topic) throw new Error("Unknown enquiry topic.");

  // Topic-specific answers go in `details`, keyed by field name.
  const details = Object.fromEntries(topic.fields.filter((field) => values[field.name]).map((field) => [field.name, values[field.name]]));

  const { error } = await createAdminClient()
    .from("enquiries")
    .insert({
      reference,
      topic: topic.id,
      topic_label: topic.label,
      full_name: values.fullName,
      phone: values.phone,
      email: orNull(values.email),
      location: values.location,
      organisation: orNull(values.organisation),
      enquiry_for: values.enquiryFor,
      reply_by: values.replyBy,
      reply_time: orNull(values.replyTime),
      details,
      message: values.message,
      consent: values.consent === "Yes",
      ip_hash: ipHash,
      customer_user_id: customerUserId,
    });
  if (error) throw error;
}

/** Email the enquiry to the team inbox. Throws if it could not be sent. */
export async function sendEnquiryNotification(values: EnquiryValues, reference: string) {
  const { subject } = buildEnquiry(values, reference);
  const topic = topicFor(values);
  const urgentFeedback = topicFor(values)?.id === "feedback" && values.kind === "Complaint";
  const rows: [string, string][] = [
    ["Name", values.fullName],
    ["Phone", values.phone],
    ...(values.email ? ([["Email", values.email]] as [string, string][]) : []),
    ["Location", values.location],
    ...(values.organisation ? ([["Organisation", values.organisation]] as [string, string][]) : []),
    ["Enquiry for", values.enquiryFor],
    ["Reply by", values.replyBy],
    ...(values.replyTime ? ([["Best time", values.replyTime]] as [string, string][]) : []),
    ...(topic?.fields
      .filter((field) => values[field.name]?.trim())
      .map((field) => [field.label.replace(/\?$/, ""), values[field.name].trim()] as [string, string]) ?? []),
    ["Message", values.message.trim()],
  ];
  const email = renderBrandedEmail({
    eyebrow: urgentFeedback ? "Complaint received" : "New website enquiry",
    title: urgentFeedback ? "Complaint needs a response" : "Enquiry received",
    greeting: "A visitor has sent a new enquiry to the Valida Medical team.",
    intro: "Review the details below and reply using the contact method the visitor selected.",
    reference,
    rows,
    action: { label: "Open enquiries in admin", href: siteUrl("/admin/enquiries") },
  });
  await sendTeamEmail({
    inbox: "enquiries",
    replyTo: values.email || undefined,
    subject: `${urgentFeedback ? "COMPLAINT " : ""}${subject}`,
    text: email.text,
    html: email.html,
  });
}
