import "server-only";

import { siteConfig } from "@/config/site";
import { siteUrl } from "@/lib/email/sendEmail";

export type EmailRow = readonly [label: string, value: string];

export type BrandedEmail = {
  eyebrow?: string;
  title: string;
  greeting: string;
  intro: string;
  reference?: string;
  rows?: readonly EmailRow[];
  note?: string;
  action?: { label: string; href: string };
};

const { contact, name, tagline } = siteConfig;

const escape = (value: string) =>
  value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/\"/g, "&quot;");

/** Shared responsive HTML and plain-text layout for customer and staff emails. */
export function renderBrandedEmail({ eyebrow = "Valida Medical", title, greeting, intro, reference, rows = [], note, action }: BrandedEmail) {
  // Use the deployed asset so Resend previews and external mail clients can fetch the logo.
  const logoUrl = siteUrl("/logo.svg");
  const footer = `${name} | ${siteConfig.location.suite}, ${siteConfig.location.building}, ${siteConfig.location.street}, Parklands, Nairobi | ${contact.phoneDisplay}`;

  const text = [
    name,
    title,
    "",
    greeting,
    intro,
    reference ? `Reference: ${reference}` : "",
    ...rows.map(([label, value]) => `${label}: ${value}`),
    note ? `\n${note}` : "",
    action ? `\n${action.label}: ${action.href}` : "",
    "",
    `Questions? Reply to this email, call ${contact.phoneDisplay} or email ${contact.email}.`,
    footer,
  ]
    .filter(Boolean)
    .join("\n");

  const rowHtml = rows
    .map(
      ([label, value]) =>
        `<tr><td style="padding:10px 0;border-top:1px solid #e5edf4;color:#607386;font-size:13px;line-height:20px;vertical-align:top;width:36%">${escape(label)}</td><td style="padding:10px 0;border-top:1px solid #e5edf4;color:#102b43;font-size:14px;font-weight:600;line-height:21px;white-space:pre-line">${escape(value)}</td></tr>`,
    )
    .join("");

  const html = `<!doctype html>
<html lang="en">
  <body style="margin:0;background:#f3f8fd;color:#102b43;font-family:Arial,Helvetica,sans-serif;-webkit-text-size-adjust:100%">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f3f8fd;padding:24px 12px">
      <tr><td align="center">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:#ffffff;border:1px solid #dbe7f1;border-radius:22px;overflow:hidden">
          <tr>
            <td style="background:#102b43;padding:24px 28px">
              <table role="presentation" cellpadding="0" cellspacing="0"><tr>
                <td valign="middle" style="padding-right:12px">
                  <img src="${escape(logoUrl)}" width="48" height="48" alt="Valida Medical logo" style="display:block;width:48px;height:48px;border:0;border-radius:50%;background:#ffffff;padding:5px;box-sizing:border-box" />
                </td>
                <td valign="middle">
                  <div style="color:#ffffff;font-family:Georgia,'Times New Roman',serif;font-size:25px;font-style:italic;line-height:29px">${escape(name)}</div>
                  <div style="margin-top:4px;color:#b6d9ff;font-size:11px;line-height:16px">${escape(tagline)}</div>
                </td>
              </tr></table>
            </td>
          </tr>
          <tr><td style="padding:30px 28px 26px">
            <p style="margin:0 0 8px;color:#2d7fd8;font-size:11px;font-weight:700;letter-spacing:1.6px;text-transform:uppercase">${escape(eyebrow)}</p>
            <h1 style="margin:0 0 20px;color:#102b43;font-size:25px;line-height:32px;font-weight:700">${escape(title)}</h1>
            <p style="margin:0 0 8px;color:#102b43;font-size:16px;line-height:24px;font-weight:700">${escape(greeting)}</p>
            <p style="margin:0 0 22px;color:#43566a;font-size:15px;line-height:24px">${escape(intro)}</p>
            ${reference ? `<p style="margin:0 0 22px;padding:13px 16px;background:#edf7ff;border:1px solid #d8ebff;border-radius:12px;color:#102b43;font-size:14px;line-height:20px">Reference <strong style="color:#2167bf">${escape(reference)}</strong></p>` : ""}
            ${rows.length ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 22px;border-bottom:1px solid #e5edf4">${rowHtml}</table>` : ""}
            ${note ? `<p style="margin:0 0 22px;padding:13px 15px;background:#f8fcff;border-left:3px solid #70b4f2;color:#43566a;font-size:13px;line-height:21px">${escape(note)}</p>` : ""}
            ${action ? `<p style="margin:0 0 24px"><a href="${escape(action.href)}" style="display:inline-block;background:#2d7fd8;color:#ffffff;text-decoration:none;font-size:14px;font-weight:700;line-height:20px;padding:12px 20px;border-radius:999px">${escape(action.label)}</a></p>` : ""}
            <p style="margin:0;color:#607386;font-size:13px;line-height:20px">Questions? Reply to this email, call ${escape(contact.phoneDisplay)} or email <a href="mailto:${escape(contact.email)}" style="color:#2167bf">${escape(contact.email)}</a>.</p>
          </td></tr>
          <tr><td style="padding:17px 28px;background:#f8fcff;border-top:1px solid #e5edf4;color:#607386;font-size:12px;line-height:19px">${escape(footer)}</td></tr>
        </table>
        <p style="margin:14px 0 0;color:#8291a0;font-size:11px;line-height:17px">This message was sent by ${escape(name)}.</p>
      </td></tr>
    </table>
  </body>
</html>`;

  return { text, html };
}

