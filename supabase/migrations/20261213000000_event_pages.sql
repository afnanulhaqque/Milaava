create table public.events (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users (id) on delete cascade,
  slug text not null unique,
  category text not null,
  title text not null check (char_length(title) between 1 and 100),
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  venue text not null,
  address text not null,
  description text not null default '',
  capacity integer not null check (capacity between 1 and 2000),
  created_at timestamptz not null default now(),
  constraint events_end_after_start check (ends_at > starts_at)
);

create table public.event_rsvps (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events (id) on delete cascade,
  guest_name text not null check (char_length(guest_name) between 1 and 100),
  attending boolean not null,
  party_size integer not null check (party_size between 1 and 2000),
  message text not null default '' check (char_length(message) <= 500),
  created_at timestamptz not null default now()
);

create index event_rsvps_event_id_idx on public.event_rsvps (event_id);

alter table public.events enable row level security;
alter table public.event_rsvps enable row level security;

grant select on public.events to anon, authenticated;
grant insert on public.events to authenticated;
grant select on public.event_rsvps to authenticated;

create policy "Event pages are publicly viewable"
  on public.events for select
  to anon, authenticated
  using (true);

create policy "Owners create their own events"
  on public.events for insert
  to authenticated
  with check ((select auth.uid()) = owner_id);

create policy "Owners view their event responses"
  on public.event_rsvps for select
  to authenticated
  using (
    exists (
      select 1
      from public.events
      where events.id = event_rsvps.event_id
        and events.owner_id = (select auth.uid())
    )
  );

create function public.get_event_page(event_slug text)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object(
    'id', events.id,
    'slug', events.slug,
    'category', events.category,
    'title', events.title,
    'start', events.starts_at,
    'end', events.ends_at,
    'venue', events.venue,
    'address', events.address,
    'description', events.description,
    'capacity', events.capacity,
    'createdAt', events.created_at,
    'confirmedGuests', coalesce(
      sum(event_rsvps.party_size) filter (where event_rsvps.attending),
      0
    )
  )
  from public.events
  left join public.event_rsvps on event_rsvps.event_id = events.id
  where events.slug = event_slug
  group by events.id;
$$;

create function public.submit_event_rsvp(
  p_slug text,
  p_guest_name text,
  p_attending boolean,
  p_party_size integer,
  p_message text
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  target_event public.events%rowtype;
  confirmed_guests integer;
begin
  if char_length(trim(p_guest_name)) not between 1 and 100 then
    raise exception 'Enter a name between 1 and 100 characters.';
  end if;
  if p_party_size not between 1 and 2000 then
    raise exception 'Guest count must be between 1 and 2000.';
  end if;
  if char_length(coalesce(p_message, '')) > 500 then
    raise exception 'The note must be 500 characters or fewer.';
  end if;

  select *
  into target_event
  from public.events
  where slug = p_slug
  for update;

  if not found then
    raise exception 'This event could not be found.';
  end if;

  select coalesce(sum(party_size), 0)::integer
  into confirmed_guests
  from public.event_rsvps
  where event_id = target_event.id
    and attending;

  if p_attending and confirmed_guests + p_party_size > target_event.capacity then
    raise exception 'There are not enough places left for this RSVP.';
  end if;

  insert into public.event_rsvps (event_id, guest_name, attending, party_size, message)
  values (
    target_event.id,
    trim(p_guest_name),
    p_attending,
    p_party_size,
    coalesce(p_message, '')
  );

  return public.get_event_page(p_slug);
end;
$$;

revoke all on function public.get_event_page(text) from public;
revoke all on function public.submit_event_rsvp(text, text, boolean, integer, text) from public;
grant execute on function public.get_event_page(text) to anon, authenticated;
grant execute on function public.submit_event_rsvp(text, text, boolean, integer, text)
  to anon, authenticated;
