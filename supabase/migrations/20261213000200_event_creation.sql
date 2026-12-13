alter table public.events
  add column map_url text not null default '',
  add column cover_image_url text not null default '',
  add column status text not null default 'published',
  add column visibility text not null default 'public',
  add column functions jsonb not null default '[]'::jsonb,
  add constraint events_status_valid check (status in ('draft', 'published')),
  add constraint events_visibility_valid check (visibility in ('public', 'unlisted')),
  add constraint events_functions_array check (jsonb_typeof(functions) = 'array');

drop policy "Event pages are publicly viewable" on public.events;

create policy "Published event pages are publicly viewable"
  on public.events for select
  to anon, authenticated
  using (status = 'published');

create policy "Owners view their own events"
  on public.events for select
  to authenticated
  using ((select auth.uid()) = owner_id);

grant update on public.events to authenticated;

create policy "Owners update their own events"
  on public.events for update
  to authenticated
  using ((select auth.uid()) = owner_id)
  with check ((select auth.uid()) = owner_id);

create or replace function public.get_event_page(event_slug text)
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
    'mapUrl', events.map_url,
    'coverImageUrl', events.cover_image_url,
    'capacity', events.capacity,
    'status', events.status,
    'visibility', events.visibility,
    'functions', events.functions,
    'createdAt', events.created_at,
    'confirmedGuests', coalesce(
      sum(event_rsvps.party_size) filter (where event_rsvps.attending),
      0
    ),
    'pollOptions', events.poll_options,
    'photos', events.photos,
    'tasks', events.tasks
  )
  from public.events
  left join public.event_rsvps on event_rsvps.event_id = events.id
  where events.slug = event_slug
    and events.status = 'published'
  group by events.id;
$$;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('event-covers', 'event-covers', true, 1500000, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

create policy "Owners upload event covers"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'event-covers'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );
