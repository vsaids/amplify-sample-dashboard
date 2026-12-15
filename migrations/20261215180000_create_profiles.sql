-- create profiles: one row per user, with admin and enabled flags

create schema if not exists private;
grant usage on schema private to authenticated;

create table public.profiles (
  id         text primary key default auth.uid() references auth."user"(id) on delete cascade,
  email      text not null,
  username   text not null,
  is_admin   boolean not null default false,
  enabled    boolean not null default true,
  created_at timestamptz not null default now()
);

-- security definer so the policies below can read profiles without recursing
create function private.is_admin() returns boolean
  language sql stable security definer set search_path = ''
  as $$ select exists (select 1 from public.profiles where id = auth.uid() and is_admin and enabled) $$;

create function private.is_enabled() returns boolean
  language sql stable security definer set search_path = ''
  as $$ select exists (select 1 from public.profiles where id = auth.uid() and enabled) $$;

grant execute on function private.is_admin() to authenticated;
grant execute on function private.is_enabled() to authenticated;

-- The first profile ever created becomes the admin. Everyone else starts as an enabled, non-admin user.
create function private.profiles_before_insert() returns trigger
  language plpgsql security definer set search_path = ''
  as $$
begin
  new.enabled := true;
  new.is_admin := not exists (select 1 from public.profiles where is_admin);
  return new;
end
$$;

create trigger profiles_before_insert before insert on public.profiles
  for each row execute function private.profiles_before_insert();

alter table public.profiles enable row level security;

create policy "profiles_select_own_or_admin" on public.profiles for select to authenticated
  using (id = (select auth.uid()) or (select private.is_admin()));

create policy "profiles_insert_own" on public.profiles for insert to authenticated
  with check (id = (select auth.uid()));

-- Admins can change other users' flags, never their own, so the last admin can't lock themselves out
create policy "profiles_update_admin" on public.profiles for update to authenticated
  using ((select private.is_admin()) and id <> (select auth.uid()))
  with check ((select private.is_admin()) and id <> (select auth.uid()));

grant select on public.profiles to authenticated;
grant insert (email, username) on public.profiles to authenticated;
grant update (enabled, is_admin) on public.profiles to authenticated;
