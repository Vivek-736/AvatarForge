-- Fix the handle_new_user trigger function.
-- The previous version referenced raw_user_meta_data which does not exist
-- on InsForge's auth.users table. InsForge stores user name in the 'name' column
-- and uses a separate profile system. We only mirror id and email here.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
begin
  insert into public.users (id, email, full_name, avatar_url)
  values (
    new.id,
    new.email,
    new.name,
    null
  )
  on conflict (id) do nothing;
  return new;
end;
$$;