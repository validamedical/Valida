/** Customer account rules, shared by the browser forms and the server. */
export const PASSWORD_MIN = 8;
export const PASSWORD_MAX = 72;
export const NAME_MAX = 120;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const normaliseEmail = (value: string) => value.trim().toLowerCase().slice(0, 254);
export const phoneDigits = (value: string) => value.replace(/\D/g, "");
export const isEmail = (value: string) => EMAIL.test(value);
export const isPhone = (value: string) => /^[+\d\s()-]+$/.test(value) && phoneDigits(value).length >= 9 && phoneDigits(value).length <= 15;

export function passwordProblem(password: string) {
  if (password.length < PASSWORD_MIN) return `Use at least ${PASSWORD_MIN} characters for your password.`;
  if (password.length > PASSWORD_MAX) return `Use ${PASSWORD_MAX} characters or fewer for your password.`;
  return null;
}

/** Verification and reset codes are digits only; Supabase sends 6 to 10 of them. */
export const cleanCode = (value: string) => value.replace(/\D/g, "").slice(0, 10);
