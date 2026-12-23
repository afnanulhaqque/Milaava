-- Ensure public.user_profiles has an email column
alter table public.user_profiles
  add column if not exists email text not null default '';

-- Automatically sync new Supabase Auth signups into public.users, public.user_profiles, and public.platform_roles
create or replace function public.handle_new_auth_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.users (id, email)
  values (new.id, new.email)
  on conflict (id) do nothing;

  insert into public.user_profiles (user_id, email, display_name, role)
  values (
    new.id,
    coalesce(new.email, ''),
    coalesce(new.raw_user_meta_data->>'full_name', ''),
    'customer'
  )
  on conflict (user_id) do update
    set email = excluded.email;

  insert into public.platform_roles (user_id, role)
  values (new.id, 'guest')
  on conflict (user_id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row
  execute function public.handle_new_auth_user();

-- Backfill any existing auth users that are missing from public.users / profile / role tables
insert into public.users (id, email)
select id, email
from auth.users
on conflict (id) do nothing;

insert into public.user_profiles (user_id, email, display_name, role)
select id, coalesce(email, ''), coalesce(raw_user_meta_data->>'full_name', ''), 'customer'
from auth.users
on conflict (user_id) do update
  set email = excluded.email;

insert into public.platform_roles (user_id, role)
select id, 'guest'
from auth.users
on conflict (user_id) do nothing;
