-- Commercial rules enforcement:
-- 1. A package covers one event, not an unlimited number of events.
-- 2. A wedding with Mehndi, Baraat and Walima counts as one event with multiple functions.
-- 3. Separate birthday or anniversary celebrations require separate purchases.
-- 4. Package upgrades are allowed by paying the difference.
-- 5. Extensions beyond the included event period can be sold separately.
-- 6. No free downloadable invitations or free paid features.
-- 7. A free account can still be allowed for registration and browsing,
--    but creating a published event requires payment.

alter table public.events
  add column if not exists payment_status text not null default 'unpaid'
    check (payment_status in ('unpaid', 'paid')),
  add column if not exists package_purchase_id uuid unique,
  add constraint events_published_requires_payment
    check (status <> 'published' or payment_status = 'paid');

create table if not exists public.package_extensions (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events(id) on delete cascade,
  added_days integer not null check (added_days > 0),
  amount_cents integer not null check (amount_cents > 0),
  payment_status text not null default 'unpaid'
    check (payment_status in ('unpaid', 'paid')),
  created_at timestamptz not null default now()
);

create or replace function public.calculate_package_upgrade_difference(
  current_slug text,
  target_slug text
)
returns integer
language sql
immutable
as $$
  with prices(slug, price_cents) as (
    values
      ('essential-event', 99900),
      ('family-celebration', 249900),
      ('grand-celebration', 599900)
  )
  select greatest(
    0,
    (select price_cents from prices where slug = target_slug) -
    (select price_cents from prices where slug = current_slug)
  );
$$;
