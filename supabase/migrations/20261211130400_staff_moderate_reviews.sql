-- Let signed-in staff read and moderate website reviews from /admin, and slow down repeat submissions.
-- Public visitors still have no access: approved reviews are read by the website server.

alter table public.reviews
  add column ip_hash text check (ip_hash is null or char_length(ip_hash) <= 128);

create index reviews_ip_hash_created_at_idx on public.reviews (ip_hash, created_at desc) where ip_hash is not null;

grant select, update on table public.reviews to authenticated;

create policy "Staff can read reviews"
  on public.reviews for select to authenticated
  using ((select public.is_staff()));

create policy "Staff can moderate reviews"
  on public.reviews for update to authenticated
  using ((select public.is_staff()))
  with check ((select public.is_staff()));
