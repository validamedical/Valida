-- Staff who can sign in to the website's /admin area, plus helpers shared by the other tables.
--
-- How access works across the website's tables:
--   * Public forms never talk to the database directly. The website's server writes with the
--     service_role key (which bypasses RLS) after validating every field.
--   * anon has no privileges on any of these tables.
--   * authenticated users only get rows through RLS policies that call public.is_staff(),
--     so a signed-in person who is not in public.staff sees nothing.

create table public.staff (
  user_id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null check (char_length(full_name) between 1 and 120),
  role text not null default 'staff' check (role in ('admin', 'staff')),
  created_at timestamptz not null default now()
);

comment on table public.staff is 'People allowed into /admin. Add rows with scripts/create-staff.mjs (service role).';

alter table public.staff enable row level security;

revoke all on table public.staff from anon, authenticated;
grant select on table public.staff to authenticated;
grant select, insert, update, delete on table public.staff to service_role;

create policy "Staff can read their own staff record"
  on public.staff for select to authenticated
  using (user_id = (select auth.uid()));

-- True when the signed-in user is on the staff list. SECURITY DEFINER so policies can call it
-- without granting staff-table access; search_path is pinned to avoid hijacking.
create or replace function public.is_staff()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.staff where user_id = (select auth.uid()));
$$;

revoke all on function public.is_staff() from public, anon;
grant execute on function public.is_staff() to authenticated, service_role;

-- Keeps updated_at current on tables that have one.
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

revoke all on function public.set_updated_at() from public, anon, authenticated;
