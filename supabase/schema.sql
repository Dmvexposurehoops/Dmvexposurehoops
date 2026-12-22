-- DMVExposureHoops initial database schema
-- Run this in the Supabase SQL Editor after creating a project.
-- Public profile fields only. Never put private contact details in this table.

create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid references auth.users(id) on delete set null,
  name text not null,
  class_year text,
  school text,
  height text,
  weight text,
  position text,
  secondary_position text,
  aau_team text,
  bio text,
  photo_url text,
  highlight_url text,
  premium_athlete boolean not null default false,
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles add column if not exists weight text;
alter table public.profiles add column if not exists secondary_position text;

create unique index if not exists profiles_owner_name_unique
  on public.profiles (owner_id, lower(name)) where owner_id is not null;

create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.profile_claims (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles(id) on delete cascade,
  claimant_id uuid not null references auth.users(id) on delete cascade,
  explanation text,
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  created_at timestamptz not null default now(),
  unique (profile_id, claimant_id)
);

create table if not exists public.submissions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  profile_id uuid references public.profiles(id) on delete set null,
  submission_type text not null check (submission_type in ('new_profile','profile_edit','highlight','article','exposure_request','other')),
  title text,
  message text not null,
  attachment_url text,
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  created_at timestamptz not null default now(),
  reviewed_at timestamptz
);

create table if not exists public.mentions (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles(id) on delete cascade,
  mention_type text not null check (mention_type in ('article','ranking','watchlist','exposure_post')),
  title text not null,
  url text,
  created_at timestamptz not null default now()
);

create or replace function public.is_dmv_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.admin_users where user_id = auth.uid()
  );
$$;

alter table public.profiles enable row level security;
alter table public.admin_users enable row level security;
alter table public.profile_claims enable row level security;
alter table public.submissions enable row level security;
alter table public.mentions enable row level security;

drop policy if exists "Approved profiles are public" on public.profiles;
create policy "Approved profiles are public" on public.profiles
  for select using (status = 'approved');

drop policy if exists "Owners can view their profiles" on public.profiles;
create policy "Owners can view their profiles" on public.profiles
  for select to authenticated using (owner_id = auth.uid() or public.is_dmv_admin());

drop policy if exists "Signed-in users can request profiles" on public.profiles;
create policy "Signed-in users can request profiles" on public.profiles
  for insert to authenticated with check (owner_id = auth.uid() and status = 'pending');

drop policy if exists "Owners can edit pending profiles" on public.profiles;
create policy "Owners can edit pending profiles" on public.profiles
  for update to authenticated using (owner_id = auth.uid() and status = 'pending')
  with check (owner_id = auth.uid() and status = 'pending');

drop policy if exists "Admins manage profiles" on public.profiles;
create policy "Admins manage profiles" on public.profiles
  for all to authenticated using (public.is_dmv_admin()) with check (public.is_dmv_admin());

drop policy if exists "Users can create claims" on public.profile_claims;
create policy "Users can create claims" on public.profile_claims
  for insert to authenticated with check (claimant_id = auth.uid() and status = 'pending');

drop policy if exists "Claimants and admins can view claims" on public.profile_claims;
create policy "Claimants and admins can view claims" on public.profile_claims
  for select to authenticated using (claimant_id = auth.uid() or public.is_dmv_admin());

drop policy if exists "Admins manage claims" on public.profile_claims;
create policy "Admins manage claims" on public.profile_claims
  for update to authenticated using (public.is_dmv_admin()) with check (public.is_dmv_admin());

drop policy if exists "Users can submit requests" on public.submissions;
create policy "Users can submit requests" on public.submissions
  for insert to authenticated with check (user_id = auth.uid() and status = 'pending');

drop policy if exists "Users can view own requests" on public.submissions;
create policy "Users can view own requests" on public.submissions
  for select to authenticated using (user_id = auth.uid() or public.is_dmv_admin());

drop policy if exists "Admins manage submissions" on public.submissions;
create policy "Admins manage submissions" on public.submissions
  for update to authenticated using (public.is_dmv_admin()) with check (public.is_dmv_admin());

drop policy if exists "Published mentions are public" on public.mentions;
create policy "Published mentions are public" on public.mentions
  for select using (exists (select 1 from public.profiles p where p.id = profile_id and p.status = 'approved'));

drop policy if exists "Admins manage mentions" on public.mentions;
create policy "Admins manage mentions" on public.mentions
  for all to authenticated using (public.is_dmv_admin()) with check (public.is_dmv_admin());

-- Explicit API privileges for the browser client.
-- Row Level Security policies above still control which rows each user can access.
grant usage on schema public to anon, authenticated;
grant select on public.profiles to anon, authenticated;
grant insert, update on public.profiles to authenticated;
grant select on public.mentions to anon, authenticated;
grant select, insert, update on public.submissions to authenticated;
grant select, insert, update on public.profile_claims to authenticated;
grant select on public.admin_users to authenticated;

-- Admin access is intentionally NOT self-service. Add the verified owner user
-- from the SQL editor after their account is created:
-- insert into public.admin_users (user_id) values ('AUTH-USER-UUID-HERE');
