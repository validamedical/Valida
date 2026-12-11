-- Equipment orders sent from the /order basket, their lines, and a status history that customers
-- can follow on /order/track (looked up server-side by reference plus phone number).
-- Prices are worked out by the website server from the catalogue, never taken from the browser.

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  reference text not null unique check (char_length(reference) between 6 and 40),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  customer_name text not null check (char_length(customer_name) between 1 and 120),
  customer_phone text not null check (char_length(customer_phone) between 7 and 120),
  -- Digits only, used to match the phone number on /order/track.
  customer_phone_digits text not null check (customer_phone_digits ~ '^[0-9]{7,20}$'),
  customer_email text check (customer_email is null or char_length(customer_email) <= 120),
  delivery_town text not null check (char_length(delivery_town) between 1 and 120),
  notes text check (notes is null or char_length(notes) <= 1000),

  item_count integer not null check (item_count > 0),
  purchase_total numeric(12, 2) not null default 0 check (purchase_total >= 0),
  hire_total numeric(12, 2) not null default 0 check (hire_total >= 0),
  estimated_total numeric(12, 2) not null check (estimated_total >= 0),

  status text not null default 'received'
    check (status in ('received', 'confirmed', 'scheduled', 'delivered', 'hire_active', 'completed', 'cancelled')),
  -- Optional message shown to the customer on /order/track.
  customer_update text check (customer_update is null or char_length(customer_update) <= 500),
  staff_note text check (staff_note is null or char_length(staff_note) <= 2000),

  ip_hash text check (ip_hash is null or char_length(ip_hash) <= 128)
);

comment on table public.orders is 'Website order requests. Written by the website server; managed by staff in /admin.';

create index orders_status_created_at_idx on public.orders (status, created_at desc);
create index orders_ip_hash_created_at_idx on public.orders (ip_hash, created_at desc) where ip_hash is not null;

create trigger orders_set_updated_at
  before update on public.orders
  for each row execute function public.set_updated_at();

create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  position smallint not null check (position between 1 and 30),

  product_id text not null check (char_length(product_id) between 1 and 80),
  product_title text not null check (char_length(product_title) between 1 and 200),
  mode text not null check (mode in ('buy', 'hire')),
  quantity integer not null check (quantity between 1 and 50),
  duration integer not null default 1 check (duration between 1 and 60),
  hire_unit text check (hire_unit is null or hire_unit in ('day', 'week', 'month')),
  unit_price numeric(12, 2) not null check (unit_price >= 0),
  line_total numeric(12, 2) not null check (line_total >= 0),
  bulk_applied boolean not null default false,

  unique (order_id, position),
  check ((mode = 'hire') = (hire_unit is not null))
);

create index order_items_order_id_idx on public.order_items (order_id);

create table public.order_status_events (
  id bigint generated always as identity primary key,
  order_id uuid not null references public.orders (id) on delete cascade,
  status text not null,
  created_at timestamptz not null default now(),
  changed_by uuid references auth.users (id) on delete set null
);

create index order_status_events_order_id_idx on public.order_status_events (order_id, created_at);

-- Every new order and every status change is recorded, whoever makes it.
create or replace function public.log_order_status()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_op = 'INSERT' or new.status is distinct from old.status then
    insert into public.order_status_events (order_id, status, changed_by)
    values (new.id, new.status, (select auth.uid()));
  end if;
  return new;
end;
$$;

revoke all on function public.log_order_status() from public, anon, authenticated;

create trigger orders_log_status
  after insert or update of status on public.orders
  for each row execute function public.log_order_status();

alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.order_status_events enable row level security;

revoke all on table public.orders, public.order_items, public.order_status_events from anon, authenticated;

grant select, update on table public.orders to authenticated;
grant select on table public.order_items, public.order_status_events to authenticated;
grant select, insert, update on table public.orders, public.order_items to service_role;
grant select, insert on table public.order_status_events to service_role;

create policy "Staff can read orders"
  on public.orders for select to authenticated
  using ((select public.is_staff()));

create policy "Staff can update orders"
  on public.orders for update to authenticated
  using ((select public.is_staff()))
  with check ((select public.is_staff()));

create policy "Staff can read order items"
  on public.order_items for select to authenticated
  using ((select public.is_staff()));

create policy "Staff can read order history"
  on public.order_status_events for select to authenticated
  using ((select public.is_staff()));
