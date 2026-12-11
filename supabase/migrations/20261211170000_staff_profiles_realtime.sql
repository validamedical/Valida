-- Admin profiles, emailed invites and live updates.
--   * staff.email: where invites and password resets are sent (sign-in still uses the username).
--   * staff.avatar_path: profile photo in the staff-avatars bucket (cropped square in the browser).
--   * staff.must_change_password: set for invited or reset accounts until they choose their own password.
--   * Staff can see the admin team list, and the admin tables stream changes to signed-in staff
--     through Supabase Realtime (still filtered by each table's Row Level Security).

alter table public.staff
  add column email text
    check (email is null or (char_length(email) <= 254 and email ~* '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$')),
  add column avatar_path text check (avatar_path is null or char_length(avatar_path) <= 200),
  add column must_change_password boolean not null default false;

create policy "Staff can read the admin team"
  on public.staff for select to authenticated
  using ((select public.is_staff()));

-- Profile photos. Public read by unguessable file name; uploads and deletes only through the
-- website's server (service role), so no storage.objects policies are granted to anyone else.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('staff-avatars', 'staff-avatars', true, 1048576, array['image/webp', 'image/jpeg', 'image/png'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

-- Live updates for the admin area. Realtime applies RLS, so anon and non-staff receive nothing.
alter publication supabase_realtime add table public.orders, public.enquiries, public.referrals, public.reviews, public.staff;
