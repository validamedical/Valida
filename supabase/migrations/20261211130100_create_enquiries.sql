-- Enquiries sent from the /contact form (appointments, orders and quotes, hire, training,
-- feedback or complaints, and general questions). Referrals have their own table.
-- Free text is limited and the form asks people not to include medical records or ID numbers.

create table public.enquiries (
  id uuid primary key default gen_random_uuid(),
  reference text not null unique check (char_length(reference) between 6 and 40),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  topic text not null check (topic in ('appointment', 'order', 'hire', 'training', 'feedback', 'general')),
  topic_label text not null check (char_length(topic_label) between 1 and 80),

  full_name text not null check (char_length(full_name) between 1 and 160),
  phone text not null check (char_length(phone) between 7 and 40),
  email text check (email is null or char_length(email) <= 160),
  location text not null check (char_length(location) between 1 and 160),
  organisation text check (organisation is null or char_length(organisation) <= 160),
  enquiry_for text not null check (char_length(enquiry_for) between 1 and 80),
  reply_by text not null check (reply_by in ('Phone call', 'WhatsApp', 'Email')),
  reply_time text check (reply_time is null or char_length(reply_time) <= 40),

  -- Topic-specific answers, e.g. {"service": "Spirometry", "hasReferral": "Yes"}.
  details jsonb not null default '{}'::jsonb check (jsonb_typeof(details) = 'object'),
  message text not null check (char_length(message) between 1 and 2000),
  consent boolean not null check (consent),

  status text not null default 'new' check (status in ('new', 'in_progress', 'closed')),
  staff_note text check (staff_note is null or char_length(staff_note) <= 2000),

  -- Keyed hash of the sender's IP, only used to slow down repeated submissions.
  ip_hash text check (ip_hash is null or char_length(ip_hash) <= 128)
);

comment on table public.enquiries is 'Website contact-form enquiries. Written by the website server; read and updated by staff in /admin.';

create index enquiries_status_created_at_idx on public.enquiries (status, created_at desc);
create index enquiries_ip_hash_created_at_idx on public.enquiries (ip_hash, created_at desc) where ip_hash is not null;

create trigger enquiries_set_updated_at
  before update on public.enquiries
  for each row execute function public.set_updated_at();

alter table public.enquiries enable row level security;

revoke all on table public.enquiries from anon, authenticated;
grant select, update on table public.enquiries to authenticated;
grant select, insert, update on table public.enquiries to service_role;

create policy "Staff can read enquiries"
  on public.enquiries for select to authenticated
  using ((select public.is_staff()));

create policy "Staff can update enquiries"
  on public.enquiries for update to authenticated
  using ((select public.is_staff()))
  with check ((select public.is_staff()));
