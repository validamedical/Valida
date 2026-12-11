import "server-only";

import { siteConfig } from "@/config/site";
import { renderBrandedEmail } from "@/lib/email/emailTemplate";
import { sendAccountEmail } from "@/lib/email/sendEmail";

const firstName = (full: string) => full.trim().split(/\s+/)[0] || "there";

/** The code that confirms a new customer's email address. Returns whether it was sent. */
export function sendSignupCode({ to, fullName, code }: { to: string; fullName: string; code: string }) {
  return sendAccountEmail({
    to,
    subject: `${code} is your ${siteConfig.name} verification code`,
    ...renderBrandedEmail({
      eyebrow: "Verify your email",
      title: "Confirm your email address",
      greeting: `Hello ${firstName(fullName)},`,
      intro: `Enter this code on the ${siteConfig.name} website to finish creating your account. Your account is where you send orders and follow them from start to finish.`,
      rows: [["Verification code", code]],
      note: "The code works once and expires soon. If you didn't try to create an account, you can ignore this email.",
    }),
  });
}

/** The code that lets a customer choose a new password. Returns whether it was sent. */
export function sendResetCode({ to, fullName, code }: { to: string; fullName: string; code: string }) {
  return sendAccountEmail({
    to,
    subject: `${code} is your ${siteConfig.name} password reset code`,
    ...renderBrandedEmail({
      eyebrow: "Password reset",
      title: "Reset your password",
      greeting: `Hello ${firstName(fullName)},`,
      intro: "Enter this code on the website, then choose a new password.",
      rows: [["Reset code", code]],
      note: "The code works once and expires soon. If you didn't ask to reset your password, ignore this email; your password hasn't changed.",
    }),
  });
}
