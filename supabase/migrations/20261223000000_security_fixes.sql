-- 1. Users may edit their profile, but never their own role.
revoke insert, update on public.user_profiles from anon, authenticated;

do $$
declare cols text;
begin
  select string_agg(quote_ident(column_name), ', ')
  into cols
  from information_schema.columns
  where table_schema = 'public' and table_name = 'user_profiles' and column_name <> 'role';
  execute format('grant insert (%s), update (%s) on public.user_profiles to authenticated', cols, cols);
end $$;

-- 2. Only the host can add photos and tasks, or tick tasks off.
create or replace function public.add_event_photo(p_slug text, p_url text, p_caption text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  photo jsonb;
begin
  if not exists (
    select 1 from public.events
    where slug = p_slug and owner_id = (select auth.uid())
  ) then
    raise exception 'Only the event host can do this.';
  end if;

  if char_length(trim(p_url)) = 0 or char_length(p_url) > 2000 then
    raise exception 'Enter a valid photo URL.';
  end if;
  if char_length(coalesce(p_caption, '')) > 120 then
    raise exception 'The photo caption must be 120 characters or fewer.';
  end if;

  photo := jsonb_build_object(
    'id', gen_random_uuid(),
    'url', trim(p_url),
    'caption', coalesce(trim(p_caption), ''),
    'addedAt', now()
  );

  update public.events
  set photos = photos || jsonb_build_array(photo)
  where slug = p_slug;

  if not found then
    raise exception 'This event could not be found.';
  end if;

  return public.get_event_page(p_slug);
end;
$$;

create or replace function public.add_event_task(
  p_slug text,
  p_title text,
  p_category text,
  p_assignee text
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  task jsonb;
begin
  if not exists (
    select 1 from public.events
    where slug = p_slug and owner_id = (select auth.uid())
  ) then
    raise exception 'Only the event host can do this.';
  end if;

  if char_length(trim(p_title)) not between 1 and 120 then
    raise exception 'Enter a task between 1 and 120 characters.';
  end if;
  if p_category not in ('Food', 'Gifts', 'Purchases', 'Other') then
    raise exception 'Choose a valid task category.';
  end if;
  if char_length(trim(p_assignee)) not between 1 and 100 then
    raise exception 'Enter a task owner between 1 and 100 characters.';
  end if;

  task := jsonb_build_object(
    'id', gen_random_uuid(),
    'title', trim(p_title),
    'category', p_category,
    'assignee', trim(p_assignee),
    'completed', false,
    'createdAt', now()
  );

  update public.events
  set tasks = tasks || jsonb_build_array(task)
  where slug = p_slug;

  if not found then
    raise exception 'This event could not be found.';
  end if;

  return public.get_event_page(p_slug);
end;
$$;

create or replace function public.toggle_event_task(p_slug text, p_task_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  updated_tasks jsonb;
begin
  if not exists (
    select 1 from public.events
    where slug = p_slug and owner_id = (select auth.uid())
  ) then
    raise exception 'Only the event host can do this.';
  end if;

  if not exists (
    select 1
    from public.events
    where slug = p_slug
      and exists (
        select 1
        from jsonb_array_elements(tasks) task
        where task->>'id' = p_task_id::text
      )
  ) then
    raise exception 'This task could not be found.';
  end if;

  select jsonb_agg(
    case
      when task->>'id' = p_task_id::text
        then jsonb_set(task, '{completed}', to_jsonb(not (task->>'completed')::boolean))
      else task
    end
  )
  into updated_tasks
  from public.events
  cross join jsonb_array_elements(tasks) task
  where slug = p_slug;

  update public.events
  set tasks = updated_tasks
  where slug = p_slug;

  return public.get_event_page(p_slug);
end;
$$;

revoke execute on function public.add_event_photo(text, text, text) from public, anon;
revoke execute on function public.add_event_task(text, text, text, text) from public, anon;
revoke execute on function public.toggle_event_task(text, uuid) from public, anon;

-- 3. Unlisted events can't be listed. Guests with the link still use get_event_page.
drop policy "Published event pages are publicly viewable" on public.events;
create policy "Published event pages are publicly viewable"
  on public.events for select
  to anon, authenticated
  using (status = 'published' and visibility = 'public');

-- 4. Tell the app whether the viewer is the host.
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
    'tasks', events.tasks,
    'isOwner', coalesce(events.owner_id = (select auth.uid()), false)
  )
  from public.events
  left join public.event_rsvps on event_rsvps.event_id = events.id
  where events.slug = event_slug
    and events.status = 'published'
  group by events.id;
$$;
