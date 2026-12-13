alter table public.events
  add column poll_options jsonb not null default '[]'::jsonb,
  add column photos jsonb not null default '[]'::jsonb,
  add column tasks jsonb not null default '[]'::jsonb;

alter table public.events
  add constraint events_poll_options_array check (jsonb_typeof(poll_options) = 'array'),
  add constraint events_photos_array check (jsonb_typeof(photos) = 'array'),
  add constraint events_tasks_array check (jsonb_typeof(tasks) = 'array');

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
    'capacity', events.capacity,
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
  group by events.id;
$$;

create function public.submit_event_poll_vote(p_slug text, p_option_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  updated_options jsonb;
begin
  if not exists (
    select 1
    from public.events
    where slug = p_slug
      and exists (
        select 1
        from jsonb_array_elements(poll_options) option
        where option->>'id' = p_option_id::text
      )
  ) then
    raise exception 'This date option could not be found.';
  end if;

  select jsonb_agg(
    case
      when option->>'id' = p_option_id::text
        then jsonb_set(
          option,
          '{votes}',
          to_jsonb(coalesce((option->>'votes')::integer, 0) + 1)
        )
      else option
    end
  )
  into updated_options
  from public.events
  cross join jsonb_array_elements(poll_options) option
  where slug = p_slug;

  update public.events
  set poll_options = updated_options
  where slug = p_slug;

  return public.get_event_page(p_slug);
end;
$$;

create function public.add_event_photo(p_slug text, p_url text, p_caption text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  photo jsonb;
begin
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

create function public.add_event_task(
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

create function public.toggle_event_task(p_slug text, p_task_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  updated_tasks jsonb;
begin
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

revoke all on function public.submit_event_poll_vote(text, uuid) from public;
revoke all on function public.add_event_photo(text, text, text) from public;
revoke all on function public.add_event_task(text, text, text, text) from public;
revoke all on function public.toggle_event_task(text, uuid) from public;

grant execute on function public.submit_event_poll_vote(text, uuid) to anon, authenticated;
grant execute on function public.add_event_photo(text, text, text) to anon, authenticated;
grant execute on function public.add_event_task(text, text, text, text) to anon, authenticated;
grant execute on function public.toggle_event_task(text, uuid) to anon, authenticated;
