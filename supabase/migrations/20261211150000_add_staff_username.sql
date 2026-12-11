-- Staff sign in to /admin with a username (for example sam-admin-001) instead of an email address.
-- Supabase Auth still needs an email, so each username maps to an internal sign-in address
-- (<username>@<STAFF_LOGIN_DOMAIN>) that is never emailed; see src/lib/admin/staffLogin.ts.

alter table public.staff
  add column username text check (username ~ '^[a-z0-9][a-z0-9._-]{2,39}$');

create unique index staff_username_key on public.staff (username);
