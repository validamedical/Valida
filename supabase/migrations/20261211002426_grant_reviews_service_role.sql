-- Allow the server-only Supabase client to submit and moderate reviews.
grant select, insert, update on table public.reviews to service_role;
