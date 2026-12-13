alter table public.events
  add column package_slug text not null default 'essential-event'
    check (
      package_slug in ('essential-event', 'family-celebration', 'grand-celebration')
    ),
  add column package_price_cents integer not null default 99900
    check (package_price_cents > 0),
  add column package_active_until timestamptz not null default (now() + interval '30 days');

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
    'packageSlug', events.package_slug,
    'packagePriceCents', events.package_price_cents,
    'packageActiveUntil', events.package_active_until,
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
