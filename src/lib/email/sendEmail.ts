import "server-only";

import { siteConfig } from "@/config/site";

type Inbox = "orders" | "referrals" | "enquiries" | "reviews";

type Attachment = {
  filename: string;
  content: string;
  content_type: string;
  content_id?: string;
};

const inboxEnv: Record<Inbox, string | undefined> = {
  orders: process.env.ORDER_NOTIFICATION_EMAIL,
  referrals: process.env.REFERRAL_NOTIFICATION_EMAIL,
  enquiries: process.env.ENQUIRY_NOTIFICATION_EMAIL,
  reviews: process.env.REVIEW_NOTIFICATION_EMAIL,
};

/** The team inbox for a kind of message; each falls back to the general notification address. */
export const teamInbox = (inbox: Inbox) => inboxEnv[inbox] || process.env.NOTIFICATION_EMAIL || process.env.REFERRAL_NOTIFICATION_EMAIL || siteConfig.contact.email;

/** Public site address for links in emails, e.g. https://validamed.co.ke. */
export function siteUrl(path = "") {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  const base = configured && /^https:\/\//.test(configured) ? configured.replace(/\/+$/, "") : "https://validamed.co.ke";
  return `${base}${path}`;
}

type Message = { to: string; subject: string; text: string; html?: string; replyTo?: string; attachments?: Attachment[] };

/** Send one email through Resend from the verified domain. Throws if it could not be sent. */
async function deliver({ to, subject, text, html, replyTo, attachments }: Message) {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) throw new Error("RESEND_API_KEY is not configured.");
  const from = process.env.RESEND_FROM_EMAIL || "Valida Medical <onboarding@resend.dev>";

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from,
      to: [to],
      ...(replyTo ? { reply_to: replyTo } : {}),
      subject,
      text,
      ...(html ? { html } : {}),
      ...(attachments?.length ? { attachments } : {}),
    }),
  });

  if (!response.ok) throw new Error(`Resend returned ${response.status}: ${(await response.text().catch(() => "")).slice(0, 200)}`);
}

/** Notify the team. Throws if it could not be sent. */
export async function sendTeamEmail({ inbox, subject, text, html, replyTo, attachments }: { inbox: Inbox; subject: string; text: string; html?: string; replyTo?: string; attachments?: Attachment[] }) {
  await deliver({ to: teamInbox(inbox), subject, text, html, replyTo, attachments });
}

/** Send without failing the caller; used after a submission is already saved in the database. */
export async function sendTeamEmailQuietly(email: Parameters<typeof sendTeamEmail>[0]) {
  try {
    await sendTeamEmail(email);
  } catch (error) {
    console.error(`Team email (${email.inbox}) not sent`, error);
  }
}

/**
 * Automatic email to a customer or referrer (confirmations and order updates). Replies go to the
 * team inbox. Never throws: the submission is already saved, so a failed email is only logged.
 */
export async function sendCustomerEmail(message: Message & { replyInbox?: Inbox }) {
  const to = message.to.trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(to)) return;
  try {
    await deliver({ ...message, to, replyTo: message.replyTo ?? teamInbox(message.replyInbox ?? "enquiries") });
  } catch (error) {
    console.error("Customer email not sent", error);
  }
}

/** A direct email to one person (staff invites, customer codes). Never throws; returns whether it was sent. */
export async function sendStaffEmail(message: Message): Promise<boolean> {
  const to = message.to.trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(to)) return false;
  try {
    await deliver({ ...message, to });
    return true;
  } catch (error) {
    console.error("Staff email not sent", error);
    return false;
  }
}

/** Account emails to customers (verification and reset codes). Same delivery as staff emails. */
export const sendAccountEmail = sendStaffEmail;
