create table public.users (
  id uuid primary key references auth.users (id) on delete cascade,
  email text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.user_profiles (
  user_id uuid primary key references public.users (id) on delete cascade,
  display_name text not null default '',
  avatar_url text not null default '',
  phone text not null default '',
  timezone text not null default 'UTC',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

insert into public.users (id, email)
select id, email
from auth.users
on conflict (id) do update set email = excluded.email;

create function public.sync_auth_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.users (id, email)
  values (new.id, new.email)
  on conflict (id) do update
  set email = excluded.email,
      updated_at = now();
  return new;
end;
$$;

create trigger sync_auth_user_to_public_users
  after insert or update of email on auth.users
  for each row execute function public.sync_auth_user();

create table public.categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (char_length(slug) between 1 and 80),
  name text not null check (char_length(name) between 1 and 100),
  parent_id uuid references public.categories (id) on delete set null,
  description text not null default '',
  is_active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

alter table public.events
  add column category_id uuid references public.categories (id) on delete set null;

create table public.event_functions (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events (id) on delete cascade,
  title text not null check (char_length(title) between 1 and 100),
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  venue text not null default '',
  address text not null default '',
  description text not null default '',
  created_at timestamptz not null default now(),
  constraint event_functions_end_after_start check (ends_at > starts_at),
  unique (id, event_id)
);

create table public.packages (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (char_length(slug) between 1 and 80),
  name text not null check (char_length(name) between 1 and 100),
  description text not null default '',
  price_cents integer not null check (price_cents >= 0),
  currency text not null check (currency ~ '^[A-Z]{3}$'),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.package_features (
  id uuid primary key default gen_random_uuid(),
  package_id uuid not null references public.packages (id) on delete cascade,
  feature_key text not null check (char_length(feature_key) between 1 and 100),
  label text not null check (char_length(label) between 1 and 160),
  value jsonb not null default 'true'::jsonb,
  sort_order integer not null default 0,
  unique (package_id, feature_key)
);

create table public.purchases (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events (id) on delete cascade,
  package_id uuid not null references public.packages (id) on delete restrict,
  purchaser_id uuid not null references public.users (id) on delete restrict,
  status text not null default 'pending'
    check (status in ('pending', 'active', 'superseded', 'cancelled', 'refunded', 'expired')),
  amount_cents integer not null check (amount_cents >= 0),
  currency text not null check (currency ~ '^[A-Z]{3}$'),
  purchased_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index purchases_one_active_package_per_event_idx
  on public.purchases (event_id)
  where status = 'active';

create index purchases_event_history_idx
  on public.purchases (event_id, created_at desc);

create table public.payments (
  id uuid primary key default gen_random_uuid(),
  purchase_id uuid not null references public.purchases (id) on delete restrict,
  provider text not null check (char_length(provider) between 1 and 80),
  provider_reference text,
  status text not null default 'pending'
    check (status in ('pending', 'authorized', 'succeeded', 'failed', 'cancelled', 'refunded')),
  amount_cents integer not null check (amount_cents >= 0),
  currency text not null check (currency ~ '^[A-Z]{3}$'),
  paid_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (provider, provider_reference)
);

create table public.invitations (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events (id) on delete cascade,
  created_by uuid not null references public.users (id) on delete restrict,
  token_hash text not null unique check (char_length(token_hash) between 32 and 256),
  label text not null default '',
  expires_at timestamptz,
  revoked_at timestamptz,
  created_at timestamptz not null default now(),
  unique (id, event_id)
);
create index invitations_event_id_idx on public.invitations (event_id);

create table public.guests (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events (id) on delete cascade,
  invitation_id uuid,
  name text not null check (char_length(name) between 1 and 100),
  email text,
  phone text,
  created_at timestamptz not null default now(),
  unique (id, event_id),
  foreign key (invitation_id, event_id)
    references public.invitations (id, event_id) on delete restrict
);

create index guests_event_id_idx on public.guests (event_id);

create table public.rsvps (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events (id) on delete cascade,
  guest_id uuid not null,
  attending boolean not null,
  party_size integer not null default 1 check (party_size between 1 and 2000),
  message text not null default '' check (char_length(message) <= 500),
  responded_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  unique (guest_id),
  foreign key (guest_id, event_id)
    references public.guests (id, event_id) on delete cascade
);

create index rsvps_event_id_idx on public.rsvps (event_id);

create table public.co_organizers (
  event_id uuid not null references public.events (id) on delete cascade,
  user_id uuid not null references public.users (id) on delete cascade,
  role text not null default 'editor' check (role in ('admin', 'editor', 'viewer')),
  invited_by uuid references public.users (id) on delete set null,
  created_at timestamptz not null default now(),
  primary key (event_id, user_id)
);

create table public.polls (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events (id) on delete cascade,
  title text not null check (char_length(title) between 1 and 160),
  description text not null default '',
  status text not null default 'open' check (status in ('draft', 'open', 'closed')),
  closes_at timestamptz,
  created_at timestamptz not null default now(),
  unique (id, event_id)
);

create table public.poll_options (
  id uuid primary key default gen_random_uuid(),
  poll_id uuid not null references public.polls (id) on delete cascade,
  label text not null check (char_length(label) between 1 and 160),
  starts_at timestamptz,
  ends_at timestamptz,
  created_at timestamptz not null default now(),
  constraint poll_options_end_after_start
    check (starts_at is null or ends_at is null or ends_at > starts_at),
  unique (id, poll_id)
);
create index polls_event_id_idx on public.polls (event_id);
create index poll_options_poll_id_idx on public.poll_options (poll_id);

create table public.poll_votes (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null,
  poll_id uuid not null,
  poll_option_id uuid not null,
  guest_id uuid not null,
  created_at timestamptz not null default now(),
  unique (poll_option_id, guest_id),
  foreign key (poll_id, event_id)
    references public.polls (id, event_id) on delete cascade,
  foreign key (poll_option_id, poll_id)
    references public.poll_options (id, poll_id) on delete cascade,
  foreign key (guest_id, event_id)
    references public.guests (id, event_id) on delete cascade
);

create index poll_votes_poll_option_idx on public.poll_votes (poll_option_id);

create table public.albums (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events (id) on delete cascade,
  title text not null check (char_length(title) between 1 and 120),
  description text not null default '',
  is_shared boolean not null default false,
  created_at timestamptz not null default now(),
  unique (id, event_id)
);
create index albums_event_id_idx on public.albums (event_id);

create table public.media (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null,
  album_id uuid not null,
  uploaded_by uuid references public.users (id) on delete set null,
  storage_path text not null unique,
  mime_type text not null,
  caption text not null default '' check (char_length(caption) <= 500),
  created_at timestamptz not null default now(),
  foreign key (album_id, event_id)
    references public.albums (id, event_id) on delete cascade
);

create index media_event_id_idx on public.media (event_id);

create table public.group_orders (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events (id) on delete cascade,
  title text not null check (char_length(title) between 1 and 160),
  description text not null default '',
  status text not null default 'open' check (status in ('open', 'ordered', 'closed')),
  created_by uuid not null references public.users (id) on delete restrict,
  created_at timestamptz not null default now(),
  unique (id, event_id)
);
create index group_orders_event_id_idx on public.group_orders (event_id);

create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null,
  group_order_id uuid not null,
  name text not null check (char_length(name) between 1 and 160),
  quantity integer not null default 1 check (quantity between 1 and 10000),
  notes text not null default '',
  created_by uuid references public.users (id) on delete set null,
  created_at timestamptz not null default now(),
  foreign key (group_order_id, event_id)
    references public.group_orders (id, event_id) on delete cascade
);

create index order_items_group_order_id_idx on public.order_items (group_order_id);

create table public.qr_tokens (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null,
  guest_id uuid not null,
  token_hash text not null unique check (char_length(token_hash) between 32 and 256),
  expires_at timestamptz,
  revoked_at timestamptz,
  created_at timestamptz not null default now(),
  foreign key (guest_id, event_id)
    references public.guests (id, event_id) on delete cascade
);
create index qr_tokens_event_id_idx on public.qr_tokens (event_id);

create table public.check_ins (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null,
  guest_id uuid not null,
  checked_in_by uuid references public.users (id) on delete set null,
  checked_in_at timestamptz not null default now(),
  notes text not null default '',
  unique (event_id, guest_id),
  foreign key (guest_id, event_id)
    references public.guests (id, event_id) on delete cascade
);

create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users (id) on delete cascade,
  event_id uuid references public.events (id) on delete cascade,
  type text not null check (char_length(type) between 1 and 80),
  title text not null check (char_length(title) between 1 and 160),
  body text not null default '',
  data jsonb not null default '{}'::jsonb check (jsonb_typeof(data) = 'object'),
  read_at timestamptz,
  created_at timestamptz not null default now()
);

create index notifications_user_unread_idx
  on public.notifications (user_id, created_at desc)
  where read_at is null;

create table public.event_activity_logs (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events (id) on delete cascade,
  actor_id uuid references public.users (id) on delete set null,
  action text not null check (char_length(action) between 1 and 100),
  details jsonb not null default '{}'::jsonb
    check (jsonb_typeof(details) = 'object'),
  created_at timestamptz not null default now()
);

create index event_activity_logs_event_id_idx
  on public.event_activity_logs (event_id, created_at desc);

create function public.can_manage_event(p_event_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.events e
    where e.id = p_event_id
      and (
        e.owner_id = (select auth.uid())
        or exists (
          select 1
          from public.co_organizers co
          where co.event_id = e.id
            and co.user_id = (select auth.uid())
            and co.role in ('admin', 'editor')
        )
      )
  );
$$;

create function public.can_view_event(p_event_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.events e
    where e.id = p_event_id
      and (
        e.owner_id = (select auth.uid())
        or exists (
          select 1
          from public.co_organizers co
          where co.event_id = e.id
            and co.user_id = (select auth.uid())
        )
      )
  );
$$;

create function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

revoke all on function public.sync_auth_user() from public;
revoke all on function public.can_manage_event(uuid) from public;
revoke all on function public.can_view_event(uuid) from public;
revoke all on function public.set_updated_at() from public;
grant execute on function public.can_manage_event(uuid) to authenticated;
grant execute on function public.can_view_event(uuid) to authenticated;

create trigger set_user_profiles_updated_at
  before update on public.user_profiles
  for each row execute function public.set_updated_at();

create trigger set_packages_updated_at
  before update on public.packages
  for each row execute function public.set_updated_at();

create trigger set_purchases_updated_at
  before update on public.purchases
  for each row execute function public.set_updated_at();

create trigger set_payments_updated_at
  before update on public.payments
  for each row execute function public.set_updated_at();

alter table public.users enable row level security;
alter table public.user_profiles enable row level security;
alter table public.categories enable row level security;
alter table public.event_functions enable row level security;
alter table public.packages enable row level security;
alter table public.package_features enable row level security;
alter table public.purchases enable row level security;
alter table public.payments enable row level security;
alter table public.invitations enable row level security;
alter table public.guests enable row level security;
alter table public.rsvps enable row level security;
alter table public.co_organizers enable row level security;
alter table public.polls enable row level security;
alter table public.poll_options enable row level security;
alter table public.poll_votes enable row level security;
alter table public.albums enable row level security;
alter table public.media enable row level security;
alter table public.group_orders enable row level security;
alter table public.order_items enable row level security;
alter table public.qr_tokens enable row level security;
alter table public.check_ins enable row level security;
alter table public.notifications enable row level security;
alter table public.event_activity_logs enable row level security;

grant select on public.users, public.user_profiles to authenticated;
grant insert, update on public.user_profiles to authenticated;
grant select on public.categories, public.packages, public.package_features to anon, authenticated;
grant select, insert, update, delete on public.event_functions to authenticated;
grant select on public.purchases to authenticated;
grant select, insert, update, delete on public.invitations, public.guests, public.rsvps,
  public.co_organizers, public.polls, public.poll_options, public.poll_votes,
  public.albums, public.media, public.group_orders, public.order_items,
  public.qr_tokens, public.check_ins to authenticated;
grant select on public.notifications to authenticated;
grant update (read_at) on public.notifications to authenticated;
grant select on public.event_activity_logs to authenticated;

create policy "Users read their own account"
  on public.users for select to authenticated
  using (id = (select auth.uid()));

create policy "Users read their own profile"
  on public.user_profiles for select to authenticated
  using (user_id = (select auth.uid()));

create policy "Users create their own profile"
  on public.user_profiles for insert to authenticated
  with check (user_id = (select auth.uid()));

create policy "Users update their own profile"
  on public.user_profiles for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create policy "Active categories are publicly viewable"
  on public.categories for select to anon, authenticated
  using (is_active);

create policy "Active packages are publicly viewable"
  on public.packages for select to anon, authenticated
  using (is_active);

create policy "Features of active packages are publicly viewable"
  on public.package_features for select to anon, authenticated
  using (
    exists (
      select 1 from public.packages p
      where p.id = package_features.package_id and p.is_active
    )
  );

create policy "Event managers manage event functions"
  on public.event_functions for all to authenticated
  using ((select public.can_manage_event(event_id)))
  with check ((select public.can_manage_event(event_id)));

create policy "Event managers view package purchase history"
  on public.purchases for select to authenticated
  using ((select public.can_view_event(event_id)));

create policy "Event managers manage invitations"
  on public.invitations for all to authenticated
  using ((select public.can_manage_event(event_id)))
  with check (
    (select public.can_manage_event(event_id))
    and created_by = (select auth.uid())
  );

create policy "Event managers manage guests"
  on public.guests for all to authenticated
  using ((select public.can_manage_event(event_id)))
  with check ((select public.can_manage_event(event_id)));

create policy "Event managers manage RSVPs"
  on public.rsvps for all to authenticated
  using ((select public.can_manage_event(event_id)))
  with check ((select public.can_manage_event(event_id)));

create policy "Event participants view co-organizers"
  on public.co_organizers for select to authenticated
  using ((select public.can_view_event(event_id)));

create policy "Event owners manage co-organizers"
  on public.co_organizers for all to authenticated
  using (
    exists (
      select 1 from public.events e
      where e.id = co_organizers.event_id and e.owner_id = (select auth.uid())
    )
  )
  with check (
    exists (
      select 1 from public.events e
      where e.id = co_organizers.event_id and e.owner_id = (select auth.uid())
    )
    and user_id <> (select auth.uid())
  );

create policy "Event managers manage polls"
  on public.polls for all to authenticated
  using ((select public.can_manage_event(event_id)))
  with check ((select public.can_manage_event(event_id)));

create policy "Event managers manage poll options"
  on public.poll_options for all to authenticated
  using (
    exists (
      select 1 from public.polls p
      where p.id = poll_options.poll_id
        and (select public.can_manage_event(p.event_id))
    )
  )
  with check (
    exists (
      select 1 from public.polls p
      where p.id = poll_options.poll_id
        and (select public.can_manage_event(p.event_id))
    )
  );

create policy "Event managers manage poll votes"
  on public.poll_votes for all to authenticated
  using ((select public.can_manage_event(event_id)))
  with check ((select public.can_manage_event(event_id)));

create policy "Event managers manage albums"
  on public.albums for all to authenticated
  using ((select public.can_manage_event(event_id)))
  with check ((select public.can_manage_event(event_id)));

create policy "Event managers manage media"
  on public.media for all to authenticated
  using ((select public.can_manage_event(event_id)))
  with check (
    (select public.can_manage_event(event_id))
    and uploaded_by = (select auth.uid())
  );

create policy "Event managers manage group orders"
  on public.group_orders for all to authenticated
  using ((select public.can_manage_event(event_id)))
  with check (
    (select public.can_manage_event(event_id))
    and created_by = (select auth.uid())
  );

create policy "Event managers manage order items"
  on public.order_items for all to authenticated
  using ((select public.can_manage_event(event_id)))
  with check (
    (select public.can_manage_event(event_id))
    and (created_by is null or created_by = (select auth.uid()))
  );

create policy "Event managers manage QR tokens"
  on public.qr_tokens for all to authenticated
  using ((select public.can_manage_event(event_id)))
  with check ((select public.can_manage_event(event_id)));

create policy "Event managers manage check-ins"
  on public.check_ins for all to authenticated
  using ((select public.can_manage_event(event_id)))
  with check (
    (select public.can_manage_event(event_id))
    and (checked_in_by is null or checked_in_by = (select auth.uid()))
  );

create policy "Users read their own notifications"
  on public.notifications for select to authenticated
  using (user_id = (select auth.uid()));

create policy "Users mark their own notifications read"
  on public.notifications for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create policy "Event managers read activity history"
  on public.event_activity_logs for select to authenticated
  using ((select public.can_view_event(event_id)));
