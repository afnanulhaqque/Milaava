-- Automatically sync new Supabase Auth signups into public.user_profiles and public.platform_roles
create or replace function public.handle_new_auth_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.user_profiles (user_id, role)
  values (new.id, 'customer')
  on conflict (user_id) do nothing;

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

-- Backfill any existing auth users that are missing from profile/role tables
insert into public.user_profiles (user_id, role)
select id, 'customer'
from auth.users
on conflict (user_id) do nothing;

insert into public.platform_roles (user_id, role)
select id, 'guest'
from auth.users
on conflict (user_id) do nothing;
