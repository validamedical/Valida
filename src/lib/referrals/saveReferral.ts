import "server-only";

import type { ReferralValues } from "@/lib/referrals/referralOptions";
import { createAdminClient } from "@/lib/supabase/admin";

const orNull = (value: string) => value.trim() || null;

/** Store a validated referral. Throws if it could not be saved. */
export async function saveReferral(referral: ReferralValues, reference: string, ipHash: string) {
  const { error } = await createAdminClient()
    .from("referrals")
    .insert({
      reference,
      referrer_type: referral.referrerType,
      referrer_name: referral.referrerName,
      organisation: referral.organisation,
      referrer_phone: referral.referrerPhone,
      referrer_email: orNull(referral.referrerEmail),
      patient_initials: referral.patientInitials,
      patient_age: referral.patientAge ? Number(referral.patientAge) : null,
      patient_location: referral.location,
      care_setting: referral.setting,
      caregiver_name: orNull(referral.caregiverName),
      caregiver_phone: orNull(referral.caregiverPhone),
      services: referral.services,
      reason: referral.reason,
      urgency: referral.urgency,
      timing_note: orNull(referral.timingNote),
      support_location: referral.supportLocation,
      discharge_date: orNull(referral.dischargeDate),
      consent: referral.consent,
      ip_hash: ipHash,
    });
  if (error) throw error;
}
