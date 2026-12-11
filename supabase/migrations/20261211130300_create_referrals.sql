-- Patient referrals sent from /refer-patient.
-- The public form deliberately collects no patient identifiers (no name, date of birth, ID or
-- patient phone): only initials, an optional age and an optional family or caregiver contact.
-- Treat this table as sensitive: server-only writes, staff-only reads, no public access.

create table public.referrals (
  id uuid primary key default gen_random_uuid(),
  reference text not null unique check (char_length(reference) between 6 and 40),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  referrer_type text not null check (referrer_type in ('Hospital or clinic', 'Doctor or clinician', 'Home-care organisation', 'Family caregiver')),
  referrer_name text not null check (char_length(referrer_name) between 1 and 120),
  organisation text not null check (char_length(organisation) between 1 and 120),
  referrer_phone text not null check (char_length(referrer_phone) between 7 and 20),
  referrer_email text check (referrer_email is null or char_length(referrer_email) <= 120),

  patient_initials text not null check (char_length(patient_initials) between 1 and 6),
  patient_age smallint check (patient_age is null or patient_age between 0 and 120),
  patient_location text not null check (char_length(patient_location) between 1 and 120),
  care_setting text not null check (care_setting in ('In hospital', 'At home', 'At a clinic', 'In a care facility')),
  caregiver_name text check (caregiver_name is null or char_length(caregiver_name) <= 120),
  caregiver_phone text check (caregiver_phone is null or char_length(caregiver_phone) <= 20),

  services text[] not null check (cardinality(services) between 1 and 8),
  reason text not null check (char_length(reason) between 10 and 1000),

  urgency text not null check (urgency in ('Urgent, within 24 hours', 'This week', 'Within two weeks', 'Flexible', 'Not sure yet')),
  is_urgent boolean generated always as (urgency = 'Urgent, within 24 hours') stored,
  timing_note text check (timing_note is null or char_length(timing_note) <= 200),
  support_location text not null check (support_location in ('At the patient''s home', 'At the hospital', 'At our Parklands clinic', 'Not sure yet')),
  discharge_date date,
  consent boolean not null check (consent),

  status text not null default 'new' check (status in ('new', 'contacted', 'accepted', 'declined', 'closed')),
  staff_note text check (staff_note is null or char_length(staff_note) <= 2000),

  ip_hash text check (ip_hash is null or char_length(ip_hash) <= 128)
);

comment on table public.referrals is 'Patient referrals (no patient identifiers). Written by the website server; managed by staff in /admin.';

create index referrals_status_created_at_idx on public.referrals (status, created_at desc);
create index referrals_urgent_new_idx on public.referrals (created_at desc) where is_urgent and status = 'new';
create index referrals_ip_hash_created_at_idx on public.referrals (ip_hash, created_at desc) where ip_hash is not null;

create trigger referrals_set_updated_at
  before update on public.referrals
  for each row execute function public.set_updated_at();

alter table public.referrals enable row level security;

revoke all on table public.referrals from anon, authenticated;
grant select, update on table public.referrals to authenticated;
grant select, insert, update on table public.referrals to service_role;

create policy "Staff can read referrals"
  on public.referrals for select to authenticated
  using ((select public.is_staff()));

create policy "Staff can update referrals"
  on public.referrals for update to authenticated
  using ((select public.is_staff()))
  with check ((select public.is_staff()));
