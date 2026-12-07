-- =====================================================================
-- GeoField Team Sync — Supabase setup
-- Supabase Dashboard → SQL Editor → New query → poora paste karein → Run.
-- Dobara chalana safe hai (idempotent).
-- =====================================================================

-- ---------------------------------------------------------------- members
create table if not exists public.gf_members (
  user_id    uuid primary key references auth.users(id) on delete cascade,
  email      text,
  name       text,
  approved   boolean not null default false,
  is_admin   boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function public.gf_is_member() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.gf_members where user_id = auth.uid() and approved);
$$;

create or replace function public.gf_is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.gf_members where user_id = auth.uid() and approved and is_admin);
$$;

-- New sign-up → member row (pending). The very first user becomes admin.
create or replace function public.gf_handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
declare first_user boolean;
begin
  perform pg_advisory_xact_lock(424242);
  select not exists (select 1 from public.gf_members) into first_user;
  insert into public.gf_members (user_id, email, name, approved, is_admin)
  values (new.id, new.email,
          coalesce(nullif(new.raw_user_meta_data->>'name', ''), split_part(new.email, '@', 1)),
          first_user, first_user)
  on conflict (user_id) do nothing;
  return new;
end $$;

drop trigger if exists gf_on_auth_user_created on auth.users;
create trigger gf_on_auth_user_created after insert on auth.users
  for each row execute function public.gf_handle_new_user();

-- Users that signed up before this script ran (oldest becomes admin if no admin yet)
insert into public.gf_members (user_id, email, name, approved, is_admin)
select u.id, u.email, coalesce(nullif(u.raw_user_meta_data->>'name', ''), split_part(u.email, '@', 1)), false, false
from auth.users u
where not exists (select 1 from public.gf_members m where m.user_id = u.id);
update public.gf_members set approved = true, is_admin = true
where user_id = (select user_id from public.gf_members order by created_at, user_id limit 1)
  and not exists (select 1 from public.gf_members where is_admin);

-- Non-admins may only change their own display name.
create or replace function public.gf_members_guard() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if not public.gf_is_admin() then
    new.approved := old.approved;
    new.is_admin := old.is_admin;
    new.email := old.email;
  end if;
  new.updated_at := now();
  return new;
end $$;
drop trigger if exists gf_members_guard on public.gf_members;
create trigger gf_members_guard before update on public.gf_members
  for each row execute function public.gf_members_guard();

alter table public.gf_members enable row level security;
drop policy if exists gf_members_sel on public.gf_members;
create policy gf_members_sel on public.gf_members for select to authenticated
  using (user_id = (select auth.uid()) or public.gf_is_member());
drop policy if exists gf_members_upd on public.gf_members;
create policy gf_members_upd on public.gf_members for update to authenticated
  using (user_id = (select auth.uid()) or public.gf_is_admin())
  with check (user_id = (select auth.uid()) or public.gf_is_admin());
drop policy if exists gf_members_del on public.gf_members;
create policy gf_members_del on public.gf_members for delete to authenticated
  using (public.gf_is_admin() and user_id <> (select auth.uid()));

-- ---------------------------------------------------------------- data tables
-- Every row: owner + id (primary key), data jsonb, mt = client edit time (ms), soft delete flag,
-- updated_at = server time (sync cursor).
create table if not exists public.gf_fclasses (
  owner uuid not null default auth.uid() references auth.users(id) on delete cascade,
  id text not null,
  shared boolean not null default false,
  data jsonb not null default '{}'::jsonb,
  mt bigint not null default 0,
  deleted boolean not null default false,
  updated_at timestamptz not null default now(),
  primary key (owner, id)
);
create table if not exists public.gf_features (
  owner uuid not null default auth.uid() references auth.users(id) on delete cascade,
  id text not null,
  fc_id text not null,
  share text not null default 'inherit' check (share in ('inherit', 'shared', 'private')),
  data jsonb not null default '{}'::jsonb,
  mt bigint not null default 0,
  deleted boolean not null default false,
  updated_at timestamptz not null default now(),
  primary key (owner, id)
);
create index if not exists gf_features_fc on public.gf_features (owner, fc_id);
create table if not exists public.gf_attachments (
  owner uuid not null default auth.uid() references auth.users(id) on delete cascade,
  id text not null,
  feature_uid text not null,
  path text,
  data jsonb not null default '{}'::jsonb,
  mt bigint not null default 0,
  deleted boolean not null default false,
  updated_at timestamptz not null default now(),
  primary key (owner, id)
);
create index if not exists gf_attachments_feat on public.gf_attachments (owner, feature_uid);
create index if not exists gf_attachments_path on public.gf_attachments (path);
create table if not exists public.gf_tracks (
  owner uuid not null default auth.uid() references auth.users(id) on delete cascade,
  id text not null,
  shared boolean not null default false,
  data jsonb not null default '{}'::jsonb,
  mt bigint not null default 0,
  deleted boolean not null default false,
  updated_at timestamptz not null default now(),
  primary key (owner, id)
);
create table if not exists public.gf_bookmarks (
  owner uuid not null default auth.uid() references auth.users(id) on delete cascade,
  id text not null,
  shared boolean not null default false,
  data jsonb not null default '{}'::jsonb,
  mt bigint not null default 0,
  deleted boolean not null default false,
  updated_at timestamptz not null default now(),
  primary key (owner, id)
);
do $$ declare t text; begin
  foreach t in array array['gf_fclasses','gf_features','gf_attachments','gf_tracks','gf_bookmarks'] loop
    execute format('create index if not exists %I on public.%I (updated_at)', t || '_upd', t);
  end loop;
end $$;

-- server time on every write (the clients pull by this); an older edit never overwrites a newer one
create or replace function public.gf_touch() returns trigger
language plpgsql as $$
begin
  if tg_op = 'UPDATE' and new.mt < old.mt then
    return old;
  end if;
  new.updated_at := clock_timestamp();
  return new;
end $$;
do $$ declare t text; begin
  foreach t in array array['gf_fclasses','gf_features','gf_attachments','gf_tracks','gf_bookmarks'] loop
    execute format('drop trigger if exists gf_touch on public.%I', t);
    execute format('create trigger gf_touch before insert or update on public.%I for each row execute function public.gf_touch()', t);
  end loop;
end $$;

-- visibility helpers (security definer → no RLS recursion)
create or replace function public.gf_fc_shared(o uuid, fid text) returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce((select shared from public.gf_fclasses where owner = o and id = fid), false);
$$;
create or replace function public.gf_feature_visible(o uuid, fuid text) returns boolean
language sql stable security definer set search_path = public as $$
  select o = auth.uid() or (public.gf_is_member() and exists (
    select 1 from public.gf_features f
    where f.owner = o and f.id = fuid
      and (f.share = 'shared' or (f.share = 'inherit' and public.gf_fc_shared(f.owner, f.fc_id)))));
$$;
create or replace function public.gf_fc_visible(o uuid, fid text) returns boolean
language sql stable security definer set search_path = public as $$
  select o = auth.uid() or (public.gf_is_member() and (
    public.gf_fc_shared(o, fid) or exists (
      select 1 from public.gf_features f where f.owner = o and f.fc_id = fid and f.share = 'shared')));
$$;

-- When sharing changes, re-stamp the dependent rows so other devices pick them up.
create or replace function public.gf_fc_cascade() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.shared is distinct from old.shared then
    update public.gf_features set mt = mt where owner = new.owner and fc_id = new.id;
  end if;
  return null;
end $$;
drop trigger if exists gf_fc_cascade on public.gf_fclasses;
create trigger gf_fc_cascade after update on public.gf_fclasses
  for each row execute function public.gf_fc_cascade();

create or replace function public.gf_feature_cascade() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  update public.gf_attachments set mt = mt where owner = new.owner and feature_uid = new.id;
  if new.share = 'shared' and (tg_op = 'INSERT' or old.share is distinct from new.share) then
    update public.gf_fclasses set mt = mt where owner = new.owner and id = new.fc_id;
  end if;
  return null;
end $$;
drop trigger if exists gf_feature_cascade on public.gf_features;
create trigger gf_feature_cascade after insert or update on public.gf_features
  for each row execute function public.gf_feature_cascade();

-- ---------------------------------------------------------------- row level security
alter table public.gf_fclasses enable row level security;
alter table public.gf_features enable row level security;
alter table public.gf_attachments enable row level security;
alter table public.gf_tracks enable row level security;
alter table public.gf_bookmarks enable row level security;

do $$ declare t text; begin
  foreach t in array array['gf_fclasses','gf_features','gf_attachments','gf_tracks','gf_bookmarks'] loop
    execute format('drop policy if exists gf_ins on public.%I', t);
    execute format('create policy gf_ins on public.%I for insert to authenticated with check (owner = (select auth.uid()) and public.gf_is_member())', t);
    execute format('drop policy if exists gf_upd on public.%I', t);
    execute format('create policy gf_upd on public.%I for update to authenticated using (owner = (select auth.uid())) with check (owner = (select auth.uid()) and public.gf_is_member())', t);
    execute format('drop policy if exists gf_del on public.%I', t);
    execute format('create policy gf_del on public.%I for delete to authenticated using (owner = (select auth.uid()))', t);
    execute format('drop policy if exists gf_sel on public.%I', t);
  end loop;
end $$;
create policy gf_sel on public.gf_fclasses for select to authenticated
  using (owner = (select auth.uid()) or public.gf_fc_visible(owner, id));
create policy gf_sel on public.gf_features for select to authenticated
  using (owner = (select auth.uid()) or (public.gf_is_member() and
         (share = 'shared' or (share = 'inherit' and public.gf_fc_shared(owner, fc_id)))));
create policy gf_sel on public.gf_attachments for select to authenticated
  using (owner = (select auth.uid()) or public.gf_feature_visible(owner, feature_uid));
create policy gf_sel on public.gf_tracks for select to authenticated
  using (owner = (select auth.uid()) or (public.gf_is_member() and shared));
create policy gf_sel on public.gf_bookmarks for select to authenticated
  using (owner = (select auth.uid()) or (public.gf_is_member() and shared));

grant usage on schema public to authenticated;
grant select, insert, update, delete on public.gf_members, public.gf_fclasses, public.gf_features,
  public.gf_attachments, public.gf_tracks, public.gf_bookmarks to authenticated;
grant execute on function public.gf_is_member(), public.gf_is_admin(), public.gf_fc_shared(uuid, text),
  public.gf_feature_visible(uuid, text), public.gf_fc_visible(uuid, text) to authenticated;
revoke all on public.gf_members, public.gf_fclasses, public.gf_features,
  public.gf_attachments, public.gf_tracks, public.gf_bookmarks from anon;

-- ---------------------------------------------------------------- storage (photos / audio / video)
insert into storage.buckets (id, name, public)
values ('geofield', 'geofield', false)
on conflict (id) do nothing;

drop policy if exists gf_obj_sel on storage.objects;
create policy gf_obj_sel on storage.objects for select to authenticated
  using (bucket_id = 'geofield' and (
    (storage.foldername(name))[1] = (select auth.uid())::text
    or exists (select 1 from public.gf_attachments a where a.path = name)));
drop policy if exists gf_obj_ins on storage.objects;
create policy gf_obj_ins on storage.objects for insert to authenticated
  with check (bucket_id = 'geofield' and (storage.foldername(name))[1] = (select auth.uid())::text and public.gf_is_member());
drop policy if exists gf_obj_upd on storage.objects;
create policy gf_obj_upd on storage.objects for update to authenticated
  using (bucket_id = 'geofield' and (storage.foldername(name))[1] = (select auth.uid())::text);
drop policy if exists gf_obj_del on storage.objects;
create policy gf_obj_del on storage.objects for delete to authenticated
  using (bucket_id = 'geofield' and (storage.foldername(name))[1] = (select auth.uid())::text);

select 'GeoField setup OK' as status;
