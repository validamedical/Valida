-- Reviews submitted from the website's "Write a review" window.
-- Every review starts as 'pending' and is only shown publicly after the team approves it.
-- Access is server-only: RLS is on with no policies, and public roles have no privileges.

create table public.reviews (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),

  rating smallint not null check (rating between 1 and 5),
  service text not null check (char_length(service) between 1 and 80),
  highlights text[] not null default '{}' check (cardinality(highlights) <= 10),
  body text not null check (char_length(body) between 20 and 600),

  -- The name as typed (kept private) and the name the reviewer chose to show publicly.
  reviewer_name text check (reviewer_name is null or char_length(reviewer_name) <= 120),
  display_name text not null check (char_length(display_name) between 1 and 120),
  name_style text not null check (name_style in ('full', 'short', 'initials', 'anonymous')),

  consent_to_publish boolean not null check (consent_to_publish),

  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  moderated_at timestamptz,
  moderator_note text
);

comment on table public.reviews is 'Website reviews awaiting or after moderation. Publish only rows with status = approved.';

create index reviews_status_created_at_idx on public.reviews (status, created_at desc);

alter table public.reviews enable row level security;

revoke all on table public.reviews from anon, authenticated;

-- The website writes through the server-only Supabase client using service_role.
grant select, insert, update on table public.reviews to service_role;
