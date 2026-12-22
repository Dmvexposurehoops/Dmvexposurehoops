-- Run once in the Supabase SQL Editor to enable secondary positions on existing projects.
alter table public.profiles
  add column if not exists secondary_position text;
