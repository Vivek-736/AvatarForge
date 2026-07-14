-- Fix the handle_new_user trigger function.
-- InsForge auth.users does not have a top-level 'name' column.
-- Name and avatar_url are stored as JSONB in the 'profile' column.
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
    new.profile->>'name',
    new.profile->>'avatar_url'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;