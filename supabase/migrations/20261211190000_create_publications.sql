-- Publications: educational articles written in the admin area and shown at /publications.
--   * Any active admin can write, publish, schedule and archive (enforced by the website's server).
--   * Visitors only ever see rows with status 'published' and a published_at in the past; the
--     public pages read through the server (service role), so anon gets no table access at all.
--   * Staff can read every row (needed for live updates in the admin area through Realtime).
--   * staff.title: an optional professional title shown beside an author or medical reviewer.

alter table public.staff
  add column title text check (title is null or char_length(title) <= 80);

create table public.publications (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique
    check (char_length(slug) between 3 and 90 and slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title text not null check (char_length(title) between 1 and 160),
  summary text not null default '' check (char_length(summary) <= 300),
  topic text not null default 'breathing'
    check (topic in ('breathing', 'sleep', 'physiotherapy', 'equipment', 'caregivers', 'clinicians', 'news')),
  tags text[] not null default '{}' check (cardinality(tags) <= 8),
  -- Structured rich text from the editor (ProseMirror JSON), cleaned by the server before saving.
  body jsonb not null default '{"type":"doc","content":[]}'::jsonb check (jsonb_typeof(body) = 'object'),
  -- Plain text of the body, for search and reading time.
  body_text text not null default '',
  read_minutes smallint not null default 1 check (read_minutes between 1 and 240),
  faqs jsonb not null default '[]'::jsonb check (jsonb_typeof(faqs) = 'array'),
  cover_path text check (cover_path is null or char_length(cover_path) <= 200),
  cover_alt text not null default '' check (char_length(cover_alt) <= 200),
  cta text not null default 'contact'
    check (cta in ('appointment', 'sleep', 'hire', 'shop', 'refer', 'training', 'contact')),
  featured boolean not null default false,
  status text not null default 'draft' check (status in ('draft', 'published', 'archived')),
  published_at timestamptz,
  reviewed_at date,
  author_id uuid references public.staff (user_id) on delete set null,
  reviewer_id uuid references public.staff (user_id) on delete set null,
  updated_by uuid references public.staff (user_id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint publications_published_has_date check (status <> 'published' or published_at is not null)
);

create index publications_public_idx on public.publications (published_at desc) where status = 'published';
create index publications_topic_idx on public.publications (topic, published_at desc) where status = 'published';
create index publications_updated_idx on public.publications (updated_at desc);

create trigger publications_set_updated_at
  before update on public.publications
  for each row execute function public.set_updated_at();

alter table public.publications enable row level security;

create policy "Staff can read publications"
  on public.publications for select to authenticated
  using ((select public.is_staff()));

grant select on table public.publications to authenticated;
grant select, insert, update, delete on table public.publications to service_role;

-- Cover and in-article images. Public read by unguessable file name; uploads and deletes only
-- through the website's server (service role).
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('publication-images', 'publication-images', true, 3145728, array['image/webp', 'image/jpeg', 'image/png'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

alter publication supabase_realtime add table public.publications;
