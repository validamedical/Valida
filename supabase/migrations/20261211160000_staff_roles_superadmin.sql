-- Admin team management.
--   * superadmin: one account (Sam). Can invite standard admins, revoke or restore their access,
--     reset their passwords and delete them.
--   * admin: a standard admin. Works the orders, enquiries, referrals and reviews queues only.
--   * staff: kept for older accounts; treated like a standard admin.
-- Team changes are made by the website's server with the service_role key, after it has checked
-- that the signed-in person is the superadmin. authenticated users still can't write to this table.

alter table public.staff drop constraint staff_role_check;
alter table public.staff
  add constraint staff_role_check check (role in ('superadmin', 'admin', 'staff'));

alter table public.staff
  add column active boolean not null default true,
  add column revoked_at timestamptz,
  add column invited_by uuid references auth.users (id) on delete set null,
  add constraint staff_revoked_matches_active check (active = (revoked_at is null));

-- Only one superadmin can exist, so a standard admin can never be promoted alongside Sam by mistake.
create unique index staff_single_superadmin on public.staff ((true)) where role = 'superadmin';

update public.staff set role = 'superadmin' where username = 'sam-admin-001';

-- Revoked admins lose access to every staff-only row straight away, even before their session ends.
create or replace function public.is_staff()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.staff where user_id = (select auth.uid()) and active);
$$;

comment on table public.staff is 'People allowed into /admin. The superadmin manages standard admins from /admin/account.';
