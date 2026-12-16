-- create user data: per-user app data and uploaded files, readable only by their owner

create table public.docs (
  owner_id   text not null default auth.uid() references auth."user"(id) on delete cascade,
  key        text not null,
  body       text not null,
  updated_at timestamptz not null default now(),
  primary key (owner_id, key)
);

create table public.files (
  owner_id     text not null default auth.uid() references auth."user"(id) on delete cascade,
  id           text not null,
  content_type text not null default 'application/octet-stream',
  data         text not null,
  primary key (owner_id, id)
);

alter table public.docs enable row level security;
alter table public.files enable row level security;

-- Owner-only, and only while the account is enabled. Admins get no access to other users' data.
create policy "docs_select_own" on public.docs for select to authenticated
  using ((select auth.uid()) = owner_id and (select private.is_enabled()));
create policy "docs_insert_own" on public.docs for insert to authenticated
  with check ((select auth.uid()) = owner_id and (select private.is_enabled()));
create policy "docs_update_own" on public.docs for update to authenticated
  using ((select auth.uid()) = owner_id and (select private.is_enabled()))
  with check ((select auth.uid()) = owner_id and (select private.is_enabled()));
create policy "docs_delete_own" on public.docs for delete to authenticated
  using ((select auth.uid()) = owner_id and (select private.is_enabled()));

create policy "files_select_own" on public.files for select to authenticated
  using ((select auth.uid()) = owner_id and (select private.is_enabled()));
create policy "files_insert_own" on public.files for insert to authenticated
  with check ((select auth.uid()) = owner_id and (select private.is_enabled()));
create policy "files_update_own" on public.files for update to authenticated
  using ((select auth.uid()) = owner_id and (select private.is_enabled()))
  with check ((select auth.uid()) = owner_id and (select private.is_enabled()));
create policy "files_delete_own" on public.files for delete to authenticated
  using ((select auth.uid()) = owner_id and (select private.is_enabled()));

grant select, insert, update, delete on public.docs to authenticated;
grant select, insert, update, delete on public.files to authenticated;
