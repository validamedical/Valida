-- Customer accounts. Ordering equipment online needs an account; enquiries don't.
--   * Customers sign up with email + password (Supabase Auth). The email is verified with a code
--     the website sends; the profile below is created when they sign up.
--   * Orders (and enquiries sent while signed in) are linked to the account, so customers can see
--     everything in /account.
--   * Customers never read these tables directly: the website's server looks up their rows with the
--     service role after checking their session. That keeps staff notes and IP hashes private, and
--     is_staff() still guards every staff policy, so a customer session sees nothing in the admin tables.

create table public.customers (
  user_id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null check (char_length(full_name) between 1 and 120),
  phone text not null check (char_length(phone) between 7 and 40),
  phone_digits text not null check (phone_digits ~ '^[0-9]{9,15}$'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.customers is 'Website customer profiles (people who order equipment). Read and written only by the website server.';

create trigger customers_set_updated_at
  before update on public.customers
  for each row execute function public.set_updated_at();

alter table public.customers enable row level security;
revoke all on table public.customers from anon, authenticated;
grant select, insert, update, delete on table public.customers to service_role;

alter table public.orders add column customer_user_id uuid references auth.users (id) on delete set null;
create index orders_customer_user_id_idx on public.orders (customer_user_id, created_at desc) where customer_user_id is not null;

alter table public.enquiries add column customer_user_id uuid references auth.users (id) on delete set null;
create index enquiries_customer_user_id_idx on public.enquiries (customer_user_id, created_at desc) where customer_user_id is not null;

-- Rate limiting for account emails (verification and reset codes). Hashes only; no addresses stored.
create table public.account_events (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  kind text not null check (kind in ('signup_code', 'reset_code')),
  ip_hash text not null,
  email_hash text not null
);

create index account_events_ip_idx on public.account_events (ip_hash, kind, created_at desc);
create index account_events_email_idx on public.account_events (email_hash, kind, created_at desc);

alter table public.account_events enable row level security;
revoke all on table public.account_events from anon, authenticated;
grant select, insert, delete on table public.account_events to service_role;
