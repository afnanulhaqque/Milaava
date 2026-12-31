-- Security hardening for public.orders:
-- 1. Enforce non-negative order totals at the database level.
-- 2. Restrict INSERT so public users can only create pending orders.
-- 3. Restrict SELECT to order owners and admins (prevent reading other users' orders).
-- 4. Restrict UPDATE to admins only (prevent tampering with payment_status/status/total).
-- 5. Provide a safe SECURITY DEFINER RPC for order tracking that requires ID + matching contact.

alter table public.orders
  drop constraint if exists orders_total_non_negative;

alter table public.orders
  add constraint orders_total_non_negative check (total >= 0);

-- Drop overly permissive policies from 20261228000000_orders.sql
drop policy if exists "Allow public insert orders" on public.orders;
drop policy if exists "Allow select orders" on public.orders;
drop policy if exists "Allow update orders" on public.orders;

-- Public storefront can insert new orders only in initial pending state with non-negative total
create policy "Allow public insert pending orders"
  on public.orders
  for insert
  to anon, authenticated
  with check (
    total >= 0
    and payment_status = 'pending'
    and status = 'Pending Payment'
    and (user_id is null or user_id = auth.uid())
  );

-- Only the order owner or platform admin can read full order rows
create policy "Allow owner or admin select orders"
  on public.orders
  for select
  to authenticated
  using (
    user_id = auth.uid()
    or coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') in ('platform_admin', 'admin')
  );

-- Only platform admins can update orders (e.g. verify payment, change status)
create policy "Allow admin update orders"
  on public.orders
  for update
  to authenticated
  using (
    coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') in ('platform_admin', 'admin')
  )
  with check (
    coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') in ('platform_admin', 'admin')
  );

-- Safe public order tracking RPC (avoids exposing all orders or filter injection)
create or replace function public.track_order(
  p_order_id text,
  p_contact text default null
)
returns table (
  id text,
  created_at timestamptz,
  format text,
  status text,
  payment_status text,
  total numeric,
  tracking_number text,
  preview jsonb,
  final_files_url text,
  final_files_ready_at timestamptz
)
language sql
security definer
set search_path = public
as $$
  select
    o.id,
    o.created_at,
    o.format,
    o.status,
    o.payment_status,
    o.total,
    o.tracking_number,
    o.preview,
    o.final_files_url,
    o.final_files_ready_at
  from public.orders o
  where o.id = trim(p_order_id)
    and (
      p_contact is not null
      and trim(p_contact) <> ''
      and (
        lower(o.customer_email) = lower(trim(p_contact))
        or o.customer_phone = trim(p_contact)
        or o.customer_whatsapp = trim(p_contact)
      )
    )
  limit 1;
$$;

grant execute on function public.track_order(text, text) to anon, authenticated;
