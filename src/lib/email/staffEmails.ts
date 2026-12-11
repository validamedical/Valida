import "server-only";

import { siteConfig } from "@/config/site";
import { renderBrandedEmail } from "@/lib/email/emailTemplate";
import { sendStaffEmail, siteUrl } from "@/lib/email/sendEmail";

const firstName = (full: string) => full.trim().split(/\s+/)[0] || "there";
const SECURITY_NOTE =
  "This is a temporary password. You'll be asked to choose your own as soon as you sign in. Don't forward this email; if you weren't expecting it, ignore it and let us know.";

/** Sign-in details for a newly invited admin. Returns whether the email was sent. */
export function sendAdminInvite({ to, fullName, username, tempPassword, invitedBy }: { to: string; fullName: string; username: string; tempPassword: string; invitedBy: string }) {
  return sendStaffEmail({
    to,
    subject: `You've been invited to the ${siteConfig.name} admin`,
    ...renderBrandedEmail({
      eyebrow: "Admin invite",
      title: "Your admin account is ready",
      greeting: `Hello ${firstName(fullName)},`,
      intro: `${invitedBy} has given you admin access to the ${siteConfig.name} website, where the team handles orders, enquiries, referrals and reviews. Sign in with the details below.`,
      rows: [
        ["Sign-in page", siteUrl("/admin/login")],
        ["Username", username],
        ["Temporary password", tempPassword],
      ],
      note: SECURITY_NOTE,
      action: { label: "Sign in to the admin", href: siteUrl("/admin/login") },
    }),
  });
}

/** A new temporary password after the super admin resets it. Returns whether the email was sent. */
export function sendAdminPasswordReset({ to, fullName, username, tempPassword }: { to: string; fullName: string; username: string; tempPassword: string }) {
  return sendStaffEmail({
    to,
    subject: `Your ${siteConfig.name} admin password was reset`,
    ...renderBrandedEmail({
      eyebrow: "Password reset",
      title: "Your password has been reset",
      greeting: `Hello ${firstName(fullName)},`,
      intro: "The super admin has reset your admin password. Sign in with this temporary password, then choose a new one.",
      rows: [
        ["Sign-in page", siteUrl("/admin/login")],
        ["Username", username],
        ["Temporary password", tempPassword],
      ],
      note: SECURITY_NOTE,
      action: { label: "Sign in to the admin", href: siteUrl("/admin/login") },
    }),
  });
}

/** Security notice after an admin changes their sign-in username. Returns whether it was sent. */
export function sendUsernameChanged({ to, fullName, oldUsername, newUsername }: { to: string; fullName: string; oldUsername: string; newUsername: string }) {
  return sendStaffEmail({
    to,
    subject: `Your ${siteConfig.name} admin username was changed`,
    ...renderBrandedEmail({
      eyebrow: "Account security",
      title: "Your username has changed",
      greeting: `Hello ${firstName(fullName)},`,
      intro: "The username you use to sign in to the admin was just changed. Your password is the same.",
      rows: [
        ["Old username", oldUsername],
        ["New username", newUsername],
      ],
      note: "If you didn't make this change, contact the super admin straight away so they can secure your account.",
      action: { label: "Sign in to the admin", href: siteUrl("/admin/login") },
    }),
  });
}
