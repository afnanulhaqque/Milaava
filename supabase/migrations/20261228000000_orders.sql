-- Orders table for persisting digital & printed storefront orders across browsers/devices
create table if not exists public.orders (
  id text primary key,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  customer_name text not null default '',
  customer_email text not null default '',
  customer_phone text not null default '',
  customer_whatsapp text not null default '',
  payment_method text not null default 'bank-transfer',
  payment_status text not null default 'pending' check (payment_status in ('pending', 'verified')),
  transaction_reference text,
  format text check (format in ('Digital', 'Printed')),
  status text not null default 'Pending Payment',
  total numeric not null default 0,
  items jsonb not null default '[]'::jsonb,
  event jsonb,
  additional_services jsonb not null default '[]'::jsonb,
  revision_limit integer,
  revisions_used integer not null default 0,
  revision_requests jsonb not null default '[]'::jsonb,
  preview jsonb,
  notification_sent_at timestamptz,
  final_files_url text,
  final_files_ready_at timestamptz,
  tracking_number text,
  user_id uuid references auth.users(id) on delete set null
);

create index if not exists idx_orders_created_at on public.orders (created_at desc);
create index if not exists idx_orders_status on public.orders (status);
create index if not exists idx_orders_customer_phone on public.orders (customer_phone);
create index if not exists idx_orders_customer_email on public.orders (customer_email);

alter table public.orders enable row level security;

-- Anyone placing an order from the storefront can insert
create policy "Allow public insert orders"
  on public.orders
  for insert
  to anon, authenticated
  with check (true);

-- Anyone can read/update orders by ID (track order, payment confirmation, admin portal)
-- Note: tighten to admin/owner once full server-side order verification is enabled.
create policy "Allow select orders"
  on public.orders
  for select
  to anon, authenticated
  using (true);

create policy "Allow update orders"
  on public.orders
  for update
  to anon, authenticated
  using (true)
  with check (true);
