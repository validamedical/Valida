/**
 * Referral form options and validation, shared by the browser form and the
 * /api/referrals route so both apply the same rules.
 *
 * The public form deliberately collects no patient identifiers (name, date of
 * birth, phone or ID numbers). The team asks for those over a secure route
 * after first contact with the referrer.
 */

export const REFERRER_TYPES = [
  { value: "Hospital or clinic", label: "Hospital or clinic", organisationLabel: "Hospital or clinic name" },
  { value: "Doctor or clinician", label: "Doctor or clinician", organisationLabel: "Practice or facility" },
  { value: "Home-care organisation", label: "Home-care organisation", organisationLabel: "Organisation name" },
  { value: "Family caregiver", label: "Family caregiver", organisationLabel: "Your relationship to the patient" },
] as const;

export const REFERRAL_SERVICES = [
  "Cardiopulmonary physiotherapy",
  "Pulmonary rehabilitation",
  "Sleep assessment",
  "Spirometry or arterial blood gas testing",
  "CPAP or bilevel setup",
  "Oxygen equipment",
  "Care bed or other equipment",
  "Caregiver orientation",
] as const;

export const CARE_SETTINGS = ["In hospital", "At home", "At a clinic", "In a care facility"] as const;

export const SUPPORT_LOCATIONS = ["At the patient's home", "At the hospital", "At our Parklands clinic", "Not sure yet"] as const;

export const URGENCY_OPTIONS = ["Urgent, within 24 hours", "This week", "Within two weeks", "Flexible", "Not sure yet"] as const;

export const URGENT_OPTION = URGENCY_OPTIONS[0];

export const REFERRAL_LIMITS = { shortText: 120, initials: 6, reason: 1000, timingNote: 200 } as const;

export type ReferralValues = {
  referrerType: string;
  referrerName: string;
  organisation: string;
  referrerPhone: string;
  referrerEmail: string;
  patientInitials: string;
  patientAge: string;
  location: string;
  setting: string;
  caregiverName: string;
  caregiverPhone: string;
  services: string[];
  reason: string;
  urgency: string;
  timingNote: string;
  supportLocation: string;
  dischargeDate: string;
  consent: boolean;
};

export type ReferralField = keyof ReferralValues;
export type ReferralErrors = Partial<Record<ReferralField, string>>;

export const EMPTY_REFERRAL: ReferralValues = {
  referrerType: "",
  referrerName: "",
  organisation: "",
  referrerPhone: "",
  referrerEmail: "",
  patientInitials: "",
  patientAge: "",
  location: "",
  setting: "",
  caregiverName: "",
  caregiverPhone: "",
  services: [],
  reason: "",
  urgency: "",
  timingNote: "",
  supportLocation: "",
  dischargeDate: "",
  consent: false,
};

export const REFERRAL_STEPS = [
  { title: "You", fields: ["referrerType", "referrerName", "organisation", "referrerPhone", "referrerEmail"] },
  { title: "Patient", fields: ["patientInitials", "patientAge", "location", "setting", "caregiverName", "caregiverPhone"] },
  { title: "Support", fields: ["services", "reason"] },
  { title: "Timing", fields: ["urgency", "timingNote", "supportLocation", "dischargeDate", "consent"] },
] as const satisfies readonly { title: string; fields: readonly ReferralField[] }[];

export const isFamilyReferrer = (values: Pick<ReferralValues, "referrerType">) => values.referrerType === "Family caregiver";

const oneOf = (options: readonly string[], value: string) => options.includes(value);
const looksLikePhone = (value: string) => /^[+()\d\s-]{7,20}$/.test(value);
const looksLikeEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

/** Validate one step (0-3), or every step when `step` is omitted. */
export function validateReferral(values: ReferralValues, step?: number): ReferralErrors {
  const errors: ReferralErrors = {};
  const check = (index: number) => step === undefined || step === index;
  const tooLong = (value: string, max: number = REFERRAL_LIMITS.shortText) => value.length > max;

  if (check(0)) {
    if (!oneOf(REFERRER_TYPES.map((type) => type.value), values.referrerType)) errors.referrerType = "Choose who is making this referral.";
    if (!values.referrerName.trim()) errors.referrerName = "Add your name.";
    else if (tooLong(values.referrerName)) errors.referrerName = "Please shorten your name.";
    if (!values.organisation.trim()) errors.organisation = isFamilyReferrer(values) ? "Add your relationship to the patient." : "Add your hospital, practice or organisation.";
    else if (tooLong(values.organisation)) errors.organisation = "Please shorten this.";
    if (!looksLikePhone(values.referrerPhone.trim())) errors.referrerPhone = "Add a phone number we can reach, for example +254 712 345678.";
    const email = values.referrerEmail.trim();
    if (email ? !looksLikeEmail(email) || tooLong(email) : !isFamilyReferrer(values)) errors.referrerEmail = "Add a valid email address.";
  }

  if (check(1)) {
    const initials = values.patientInitials.trim();
    if (!initials) errors.patientInitials = "Add the patient's initials.";
    else if (tooLong(initials, REFERRAL_LIMITS.initials) || /\d/.test(initials)) errors.patientInitials = "Use initials only, for example J.K.";
    const age = values.patientAge.trim();
    if (age && !(/^\d{1,3}$/.test(age) && Number(age) <= 120)) errors.patientAge = "Add an age in years, or leave it blank.";
    if (!values.location.trim()) errors.location = "Add the town or area.";
    else if (tooLong(values.location)) errors.location = "Please shorten this.";
    if (!oneOf(CARE_SETTINGS, values.setting)) errors.setting = "Choose where the patient is now.";
    if (tooLong(values.caregiverName)) errors.caregiverName = "Please shorten this.";
    const caregiverPhone = values.caregiverPhone.trim();
    if (caregiverPhone && !looksLikePhone(caregiverPhone)) errors.caregiverPhone = "Check this phone number.";
  }

  if (check(2)) {
    if (values.services.length === 0 || !values.services.every((service) => oneOf(REFERRAL_SERVICES, service))) errors.services = "Choose at least one service.";
    const reason = values.reason.trim();
    if (reason.length < 10) errors.reason = "Briefly describe the support needed.";
    else if (tooLong(reason, REFERRAL_LIMITS.reason)) errors.reason = `Keep this under ${REFERRAL_LIMITS.reason} characters.`;
  }

  if (check(3)) {
    if (!oneOf(URGENCY_OPTIONS, values.urgency)) errors.urgency = "Choose when support is needed.";
    if (tooLong(values.timingNote, REFERRAL_LIMITS.timingNote)) errors.timingNote = "Please shorten this.";
    if (!oneOf(SUPPORT_LOCATIONS, values.supportLocation)) errors.supportLocation = "Choose where support should happen.";
    if (values.dischargeDate && !/^\d{4}-\d{2}-\d{2}$/.test(values.dischargeDate)) errors.dischargeDate = "Check this date.";
    if (values.consent !== true) errors.consent = "Confirm that you can share these details.";
  }

  return errors;
}

/** Keep only known fields with the expected types, so the server never trusts raw input. */
export function toReferralValues(input: unknown): ReferralValues {
  const source = (typeof input === "object" && input !== null ? input : {}) as Record<string, unknown>;
  const text = (key: ReferralField) => (typeof source[key] === "string" ? (source[key] as string).trim() : "");

  return {
    referrerType: text("referrerType"),
    referrerName: text("referrerName"),
    organisation: text("organisation"),
    referrerPhone: text("referrerPhone"),
    referrerEmail: text("referrerEmail"),
    patientInitials: text("patientInitials"),
    patientAge: text("patientAge"),
    location: text("location"),
    setting: text("setting"),
    caregiverName: text("caregiverName"),
    caregiverPhone: text("caregiverPhone"),
    services: Array.isArray(source.services) ? source.services.filter((item): item is string => typeof item === "string").slice(0, REFERRAL_SERVICES.length) : [],
    reason: text("reason"),
    urgency: text("urgency"),
    timingNote: text("timingNote"),
    supportLocation: text("supportLocation"),
    dischargeDate: text("dischargeDate"),
    consent: source.consent === true,
  };
}
