/**
 * Staff sign in with a username. Supabase Auth needs an email address, so each username maps to an
 * internal sign-in address on STAFF_LOGIN_DOMAIN. Nothing is ever sent to these addresses.
 * Keep scripts/create-staff.mjs in step with this file.
 */
export const USERNAME_PATTERN = /^[a-z0-9][a-z0-9._-]{2,39}$/;

export const staffLoginDomain = () => process.env.STAFF_LOGIN_DOMAIN || "staff.validamed.co.ke";

export const normaliseUsername = (value: string) => value.trim().toLowerCase();

/** The Supabase sign-in address for a username, or null if the username isn't valid. */
export function usernameToLoginEmail(username: string) {
  const name = normaliseUsername(username);
  return USERNAME_PATTERN.test(name) ? `${name}@${staffLoginDomain()}` : null;
}
