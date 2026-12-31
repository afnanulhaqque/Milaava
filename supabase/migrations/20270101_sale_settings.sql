-- Global Sale Banner Settings (single row with id = 'default')
create table if not exists public.sale_settings (
  id text primary key default 'default',
  enabled boolean not null default true,
  title text not null default 'New Year Sale',
  discount_text text not null default '50% off',
  discount_percent integer not null default 50 check (discount_percent between 0 and 100),
  date_range text not null default '1 - 15 January',
  start_date text not null default '2027-01-01',
  end_date text not null default '2027-01-15',
  cta_text text not null default 'Shop Now',
  cta_link text not null default '/shop',
  bg_color text not null default '#111827',
  text_color text not null default '#f9fafb',
  updated_at timestamptz not null default now()
);

alter table public.sale_settings enable row level security;

-- Everyone (including anonymous visitors) can read the active sale banner settings
drop policy if exists "Public can read sale_settings" on public.sale_settings;
create policy "Public can read sale_settings"
  on public.sale_settings
  for select
  using (true);

-- Authenticated users (admins) can insert/update the global sale settings
drop policy if exists "Authenticated can upsert sale_settings" on public.sale_settings;
create policy "Authenticated can upsert sale_settings"
  on public.sale_settings
  for insert
  to authenticated
  with check (true);

drop policy if exists "Authenticated can update sale_settings" on public.sale_settings;
create policy "Authenticated can update sale_settings"
  on public.sale_settings
  for update
  to authenticated
  using (true)
  with check (true);

-- Seed default row
insert into public.sale_settings (id)
values ('default')
on conflict (id) do nothing;
